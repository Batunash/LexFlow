/**
 * Stage 01: Corpus Generation
 *
 * Generates the 2,000-word frequency corpus from SUBTLEX data.
 * Creates word_id, word, frequency_rank, part_of_speech, language_code
 */

import { join } from 'path';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { randomUUID } from 'crypto';
import { PIPELINE_CONFIG, PATHS } from '../config/settings.js';
import type { LanguageCode, WordEntry } from '../types/index.js';

export class CorpusGenerator {
  private language: LanguageCode;
  private inputFile: string;
  private words: WordEntry[] = [];

  constructor(language: LanguageCode, inputFile?: string) {
    this.language = language;
    this.inputFile = inputFile || join(PATHS.rawDataDir, `subtlex-${language}.tsv`);
  }

  async generate(): Promise<WordEntry[]> {
    console.log(`📝 Generating corpus for ${this.language}...`);

    if (existsSync(this.inputFile)) {
      this.words = this.parseSubtlexFile(this.inputFile);
    } else {
      console.log(
        `⚠️  No SUBTLEX file found. Generating sample corpus for ${this.language}...`
      );
      this.words = this.generateSampleCorpus();
    }

    this.words = this.words.slice(0, PIPELINE_CONFIG.totalWords);

    this.words = this.words.map((word, index) => ({
      word_id: randomUUID(),
      word: word.word,
      frequency_rank: index + 1,
      part_of_speech: word.part_of_speech,
      language_code: this.language,
    }));

    return this.words;
  }

  private parseSubtlexFile(filepath: string): WordEntry[] {
    const content = readFileSync(filepath, 'utf-8');
    const lines = content.split('\n').filter((line) => line.trim());

    // Check if file has header (contains 'rank' or 'word')
    const startIndex = lines[0].includes('rank') || lines[0].includes('word') ? 1 : 0;

    return lines.slice(startIndex).map((line) => {
      // Split by whitespace (space or tab) and filter empty strings
      const parts = line.split(/\s+/).filter((p) => p.length > 0);

      // Handle different formats:
      // Format 1: rank word ... (standard SUBTLEX)
      // Format 2: word frequency (our downloaded file)
      let rank: number;
      let wordWithPos: string;

      if (parts.length >= 2 && !isNaN(parseInt(parts[0], 10))) {
        // Standard format: rank first
        rank = parseInt(parts[0], 10);
        wordWithPos = parts[1] || '';
      } else if (parts.length >= 2 && !isNaN(parseInt(parts[1], 10))) {
        // Our format: word first, frequency second
        rank = parseInt(parts[1], 10);
        wordWithPos = parts[0] || '';
      } else {
        // Fallback: use line as word, rank from position
        rank = 0;
        wordWithPos = parts[0] || '';
      }

      const word = wordWithPos.split('/')[0].trim().toLowerCase();
      const posString = wordWithPos.includes('/') ? wordWithPos.split('/')[1] : '';
      const pos_tags = posString
        ? posString.split('|').map((p) => p.replace(/[^a-zA-Z]/g, ''))
        : ['noun'];

      return {
        word_id: randomUUID(),
        word,
        frequency_rank: rank,
        part_of_speech: pos_tags,
        language_code: this.language,
      };
    });
  }

  private generateSampleCorpus(): WordEntry[] {
    const sampleWords: Record<LanguageCode, string[]> = {
      tr: [
        'ben', 'sen', 'o', 'biz', 'siz', 'onlar', 'bu', 'şu', 'ne', 'neler',
        'kim', 'nerede', 'ne zaman', 'nasıl', 'niçin', 'neden', 'için', 'ile',
        'gibi', 'kadar', 'sanki', 'adeta', 'iyi', 'kötü', 'güzel',
        'çirkin', 'büyük', 'küçük', 'uzun', 'kısa', 'geniş', 'dar', 'ağır',
        'hafif', 'sert', 'yumuşak', 'sıcak', 'soğuk', 'ılık', 'ağaç', 'taş',
        'demir', 'çelik', 'var', 'yok', 'olmak', 'gitmek', 'gelmek', 'bakmak',
      ],
      en: [
        'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it',
        'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this',
        'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or',
        'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
        'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
      ],
      de: [
        'der', 'die', 'und', 'das', 'ist', 'ich', 'ein', 'zu', 'den', 'von',
        'mit', 'sich', 'auf', 'für', 'in', 'ist', 'werden', 'nicht', 'dass',
        'einem', 'die', 'wir', 'haben', 'sie', 'er', 'am', 'sind', 'wurden',
        'auch', 'es', 'an', 'wie', 'worden', 'kann', 'muss', 'bekommen', 'mich',
        'einen', 'dieses', 'nach', 'hat', 'wird', 'bei', 'zeigen', 'sagen',
      ],
      it: [
        'il', 'di', 'e', 'la', 'un', 'è', 'a', 'per', 'in', 'che', 'li', 'dal',
        'i', 'lo', 'con', 'nel', 'del', 'una', 'non', 'come', 'ho', 'mi', 'questa',
        'sapere', 'può', 'gli', 'da', 'me', 'da', 'quello', 'mi', 'su', 'al',
        'alla', 'abbiamo', 'dove', 'hai', 'parlato', 'annunzi', 'fatto', 'stato',
        'tutto', 'ogni', 'così', 'altro', 'più', 'fare', 'poco', 'tempo', 'molto',
      ],
    };

    const words = sampleWords[this.language] || [];

    const corpus: WordEntry[] = words.slice(0, 2000).map((word, index) => ({
      word_id: randomUUID(),
      word: word.toLowerCase(),
      frequency_rank: index + 1,
      part_of_speech: ['noun'],
      language_code: this.language,
    }));

    while (corpus.length < PIPELINE_CONFIG.totalWords) {
      corpus.push({
        word_id: randomUUID(),
        word: `word_${corpus.length + 1}`,
        frequency_rank: corpus.length + 1,
        part_of_speech: ['noun'],
        language_code: this.language,
      });
    }

    return corpus;
  }

  save(words: WordEntry[]): void {
    const outputDir = join(PATHS.outputDir, this.language);
    mkdirSync(outputDir, { recursive: true });

    const outputFile = join(outputDir, `${this.language}_words.json`);
    writeFileSync(outputFile, JSON.stringify(words, null, 2), 'utf-8');

    console.log(`✅ Saved ${words.length} words to ${outputFile}`);
  }

  static load(language: LanguageCode): WordEntry[] {
    const filePath = join(PATHS.outputDir, language, `${language}_words.json`);

    if (!existsSync(filePath)) {
      throw new Error(`Corpus file not found: ${filePath}`);
    }

    const content = readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }
}

export async function runCorpusGeneration(
  language: LanguageCode,
  inputFile?: string
): Promise<{ success: boolean; wordsCount: number; errors: string[] }> {
  const errors: string[] = [];

  try {
    const generator = new CorpusGenerator(language, inputFile);
    const words = await generator.generate();
    generator.save(words);

    return {
      success: true,
      wordsCount: words.length,
      errors,
    };
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Unknown error');
    return {
      success: false,
      wordsCount: 0,
      errors,
    };
  }
}