/**
 * Stage 05: Slang Definitions from Urban Dictionary
 *
 * Fetches slang definitions and examples for informal-register words.
 * Uses the free Urban Dictionary API (no auth required).
 */

import { join } from 'path';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { PATHS, API_RATE_LIMITS } from '../config/settings.js';
import type { LanguageCode, WordWithSlang, SentenceRegister } from '../types/index.js';

interface UrbanDictionaryResponse {
  list: Array<{
    word: string;
    definition: string;
    example: string;
    author: string;
    written_on: string;
    thumbs_up: number;
  }>;
}

export class SlangFetcher {
  private language: LanguageCode;
  private baseUrl = 'https://api.urbandictionary.com/v0/define';

  constructor(language: LanguageCode) {
    this.language = language;
  }

  /**
   * Check if Urban Dictionary data is available for this language
   */
  isLanguageSupported(): boolean {
    // Urban Dictionary is primarily English-focused
    return this.language === 'en';
  }

  /**
   * Fetch slang data for all words
   */
  async fetchAll(words: WordWithSlang[]): Promise<WordWithSlang[]> {
    // Skip if language not supported
    if (!this.isLanguageSupported()) {
      console.log('⚠️  Urban Dictionary not available for this language. Skipping slang fetch.');
      return words;
    }

    console.log(`🗣️  Fetching slang definitions for ${words.length} words...`);

    const results: WordWithSlang[] = [];
    const errors: string[] = [];

    for (let i = 0; i < words.length; i++) {
      const word = words[i];

      try {
        // Only fetch slang for words marked as informal/slang register
        const needsSlang = word.sentences.some(
          (s) => s.register === 'slang'
        );

        let slangData = null;

        if (needsSlang) {
          slangData = await this.fetchSlang(word.word) || null;

          // Rate limiting
          if ((i + 1) % 10 === 0) {
            await this.wait(API_RATE_LIMITS.urbanDictionary * 10);
          } else {
            await this.wait(API_RATE_LIMITS.urbanDictionary);
          }
        }

        results.push({
          ...word,
          slang_definition: slangData || undefined,
          register: this.inferRegister(slangData || undefined, word),
        });

        if ((i + 1) % 100 === 0) {
          console.log(`🗣️  Progress: ${i + 1}/${words.length}`);
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unknown error';
        errors.push(`${word.word}: ${msg}`);

        results.push({
          ...word,
          slang_definition: undefined,
          register: word.register,
        });
      }
    }

    if (errors.length > 0) {
      console.log(`⚠️  ${errors.length} words had errors fetching slang`);
    }

    return results;
  }

  /**
   * Fetch slang definition from Urban Dictionary
   */
  async fetchSlang(word: string): Promise<WordWithSlang['slang_definition'] | null> {
    const params = new URLSearchParams({ term: word });
    const url = `${this.baseUrl}?${params.toString()}`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        return null;
      }

      const data = await response.json() as UrbanDictionaryResponse;

      if (!data.list || data.list.length === 0) {
        return null;
      }

      // Get the highest-voted definition
      const best = data.list[0];

      return {
        definition: best.definition,
        example: best.example,
        author: best.author,
        approved_date: best.written_on,
      };
    } catch {
      return null;
    }
  }

  /**
   * Infer register from slang data
   */
  private inferRegister(
    slangData: WordWithSlang['slang_definition'],
    word: WordWithSlang
  ): SentenceRegister {
    if (slangData) {
      const definition = slangData.definition.toLowerCase();
      const example = slangData.example.toLowerCase();

      // Check for vulgar language in definition
      const vulgarWords = ['fuck', 'shit', 'bitch', 'asshole', 'cunt', 'pussy'];
      if (vulgarWords.some((w) => definition.includes(w) || example.includes(w))) {
        return 'vulgar';
      }

      return 'slang';
    }

    // Default to existing register from classified sentences
    return word.register || 'neutral';
  }

  /**
   * Save results to file
   */
  save(words: WordWithSlang[]): void {
    const outputDir = join(PATHS.outputDir, this.language);
    mkdirSync(outputDir, { recursive: true });

    const outputFile = join(outputDir, `${this.language}_slang.json`);
    writeFileSync(outputFile, JSON.stringify(words, null, 2), 'utf-8');

    // Count slang words
    const slangCount = words.filter((w) => w.slang_definition).length;
    console.log(`✅ Saved ${words.length} word entries (${slangCount} with slang) to ${outputFile}`);
  }

  /**
   * Load from existing file
   */
  static load(language: LanguageCode): WordWithSlang[] {
    const filePath = join(PATHS.outputDir, language, `${language}_slang.json`);

    if (!existsSync(filePath)) {
      const previousFile = join(PATHS.outputDir, language, `${language}_classified.json`);
      if (existsSync(previousFile)) {
        const content = readFileSync(previousFile, 'utf-8');
        return JSON.parse(content);
      }
      throw new Error(`Slang file not found: ${filePath}`);
    }

    const content = readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }

  /**
   * Wait for specified milliseconds
   */
  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export async function runSlangFetching(
  language: LanguageCode
): Promise<{ success: boolean; fetched: number; errors: string[] }> {
  const errors: string[] = [];

  try {
    const fetcher = new SlangFetcher(language);

    // Load from slang or classified file
    let words: WordWithSlang[];
    try {
      words = SlangFetcher.load(language);
    } catch {
      const classifiedFile = join(PATHS.outputDir, language, `${language}_classified.json`);
      if (!existsSync(classifiedFile)) {
        throw new Error(`Classified file not found. Run 04_classify.ts first.`);
      }
      const content = readFileSync(classifiedFile, 'utf-8');
      words = JSON.parse(content);
    }

    const results = await fetcher.fetchAll(words);
    fetcher.save(results);

    return {
      success: true,
      fetched: results.length,
      errors,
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