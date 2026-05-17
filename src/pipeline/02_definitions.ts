/**
 * Stage 02: Definitions & IPA
 *
 * Fetches definitions, IPA pronunciation, etymology, and related words from Wiktionary API.
 * Rate-limited to avoid API blocking.
 */

import { join } from 'path';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { PATHS, API_RATE_LIMITS } from '../config/settings.js';
import type { LanguageCode, WordEntry, WordWithDefinitions, Definition } from '../types/index.js';

interface WiktionaryResponse {
  query: {
    pages: Record<
      string,
      {
        title: string;
        redirects?: Array<{ to: string }>;
        extracts?: string;
      }
    >;
  };
}

const cache: Map<string, WordWithDefinitions> = new Map();

export class DefinitionsFetcher {
  private language: LanguageCode;
  private baseUrl = 'https://en.wiktionary.org/w/api.php';

  constructor(language: LanguageCode) {
    this.language = language;
  }

  async fetchAll(
    words: WordEntry[],
    cacheOnly = false
  ): Promise<{ success: boolean; fetched: number; errors: string[] }> {
    console.log(`📚 Fetching definitions for ${words.length} words...`);

    const errors: string[] = [];
    const results: WordWithDefinitions[] = [];

    const outputDir = join(PATHS.outputDir, this.language);
    const existingFile = join(outputDir, `${this.language}_definitions.json`);

    if (existsSync(existingFile)) {
      const existingData = readFileSync(existingFile, 'utf-8');
      const existingWords: WordWithDefinitions[] = JSON.parse(existingData);
      existingWords.forEach((w) => cache.set(w.word_id, w));
      console.log(`📂 Loaded ${cache.size} cached definitions`);
    }

    if (cacheOnly) {
      return { success: true, fetched: cache.size, errors };
    }

    for (let i = 0; i < words.length; i++) {
      const word = words[i];

      try {
        let cached = cache.get(word.word_id);

        if (!cached) {
          cached = await this.fetchWordData(word);
          cache.set(word.word_id, cached);

          if ((i + 1) % 10 === 0) {
            await this.wait(API_RATE_LIMITS.wiktionary * 10);
          } else {
            await this.wait(API_RATE_LIMITS.wiktionary);
          }
        }

        results.push(cached);

        if ((i + 1) % 100 === 0) {
          console.log(`📖 Progress: ${i + 1}/${words.length}`);
          writeFileSync(existingFile, JSON.stringify(results, null, 2), 'utf-8');
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unknown error';
        errors.push(`${word.word}: ${msg}`);
        results.push({
          ...word,
          definitions: [],
          pronunciation_ipa: '',
        });
      }
    }

    mkdirSync(outputDir, { recursive: true });
    writeFileSync(existingFile, JSON.stringify(results, null, 2), 'utf-8');
    console.log(`✅ Saved ${results.length} word definitions to ${existingFile}`);

    return { success: true, fetched: results.length, errors };
  }

  private async fetchWordData(word: WordEntry): Promise<WordWithDefinitions> {
    const data = await this.fetchFromWiktionary(word.word);

    return {
      ...word,
      definitions: data.definitions,
      pronunciation_ipa: data.ipa || '',
    };
  }

  private async fetchFromWiktionary(
    word: string
  ): Promise<{
    definitions: Definition[];
    ipa?: string;
  }> {
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      titles: word,
      prop: 'extracts|info',
      explaintext: '1',
      redirects: '1',
      origin: '*',
    });

    const url = `${this.baseUrl}?${params.toString()}`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json() as WiktionaryResponse;
      const pages = data.query.pages;
      const pageId = Object.keys(pages)[0];
      const page = pages[pageId];

      if (page.title === '-1') {
        return { definitions: [], ipa: undefined };
      }

      const text = page.extracts || '';
      const definitions = this.parseDefinitions(text);

      return {
        definitions,
        ipa: this.extractIPA(text),
      };
    } catch (error) {
      console.warn(`Failed to fetch ${word}:`, error);
      return { definitions: [], ipa: undefined };
    }
  }

  private parseDefinitions(text: string): Definition[] {
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const definitions: Definition[] = [];

    for (const line of lines.slice(0, 10)) {
      if (
        line.match(/^\d+\./) ||
        line.match(/^•/) ||
        line.match(/^[\-−]/)
      ) {
        definitions.push({
          language: 'en',
          text: line.replace(/^\d+\.\s*/, ''),
        });
      }

      if (definitions.length >= 3) break;
    }

    if (definitions.length === 0 && lines.length > 0) {
      definitions.push({
        language: 'en',
        text: lines[0].substring(0, 200),
      });
    }

    return definitions;
  }

  private extractIPA(text: string): string | undefined {
    const ipaPattern = /\/[a-zA-Zɐːɑæɐɒəɚɜːɛɡɪɨʊːʌx]+/g;
    const match = text.match(ipaPattern);
    return match ? match[0] : undefined;
  }

  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export async function runDefinitionsFetch(
  language: LanguageCode,
  forceRefresh = false
): Promise<{ success: boolean; fetched: number; errors: string[] }> {
  const errors: string[] = [];

  try {
    let words: WordEntry[] = [];
    const filePath = join(PATHS.outputDir, language, `${language}_words.json`);

    if (!existsSync(filePath)) {
      throw new Error(`Corpus file not found. Run 01_corpus.ts first.`);
    }

    const content = readFileSync(filePath, 'utf-8');
    words = JSON.parse(content);

    const fetcher = new DefinitionsFetcher(language);
    const result = await fetcher.fetchAll(words, !forceRefresh);

    return {
      success: result.success,
      fetched: result.fetched,
      errors: result.errors,
    };
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Unknown error');
    return {
      success: false,
      fetched: 0,
      errors,
    };
  }
}