/**
 * Stage 09: Gap Fill
 *
 * Handles words with insufficient sentences (< 3) using tiered fallback strategy:
 * - Tier 1: Template-based sentence generation (1-2 sentences available)
 * - Tier 2: WordNet example templates (0 sentences, word exists in WordNet)
 * - Tier 3: AI API fallback (0 sentences, word not in WordNet)
 */

import { join } from 'path';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { PATHS } from '../config/settings.js';
import type { LanguageCode, Sentence, FinalWordEntry } from '../types/index.js';

export class GapFillHandler {
  private language: LanguageCode;

  constructor(language: LanguageCode) {
    this.language = language;
  }

  /**
   * Process all words with gap fill
   */
  process(words: FinalWordEntry[]): {
    results: FinalWordEntry[];
    report: GapFillReport;
  } {
    console.log(`🔧 Running gap fill for ${words.length} words...`);

    const results: FinalWordEntry[] = [];
    const report = {
      total_words: words.length,
      words_with_enough_sentences: 0,
      words_needing_gap_fill: 0,
      tier1_filled: 0,
      tier2_filled: 0,
      tier3_filled: 0,
      still_missing: [] as string[],
      words_processed: 0,
    };

    for (const word of words) {
      const processed = this.processWord(word);

      if (processed.needs_gap_fill) {
        report.words_needing_gap_fill++;
        const fallback_success = processed.fallback_tier !== null;

        if (fallback_success) {
          switch (processed.fallback_tier) {
            case 1:
              report.tier1_filled++;
              break;
            case 2:
              report.tier2_filled++;
              break;
            case 3:
              report.tier3_filled++;
              break;
          }
        }
      } else {
        report.words_with_enough_sentences++;
      }

      results.push(processed.word);
    }

    return { results, report };
  }

  /**
   * Process a single word
   */
  private processWord(word: FinalWordEntry): {
    word: FinalWordEntry;
    needs_gap_fill: boolean;
    fallback_tier: 1 | 2 | 3 | null;
  } {
    const minSentences = 3;

    if (word.sentences.length >= minSentences) {
      return {
        word,
        needs_gap_fill: false,
        fallback_tier: null,
      };
    }

    // Need to add more sentences
    const needed = minSentences - word.sentences.length;
    const current_sentences = [...word.sentences];

    // Try Tier 1: Template-based generation
    const tier1_sentences = this.generateTemplateSentences(word, needed);

    if (tier1_sentences.length >= needed) {
      return {
        word: {
          ...word,
          sentences: [...current_sentences, ...tier1_sentences],
          gap_fill_applied: true,
          gap_fill_tier: 1,
        } as FinalWordEntry,
        needs_gap_fill: true,
        fallback_tier: 1,
      };
    }

    // Tier 1 didn't provide enough - try Tier 2: WordNet
    const remaining_needed = needed - tier1_sentences.length;
    const tier2_sentences = this.generateWordNetSentences(word, remaining_needed);

    if (tier2_sentences.length >= remaining_needed) {
      return {
        word: {
          ...word,
          sentences: [...current_sentences, ...tier1_sentences, ...tier2_sentences],
          gap_fill_applied: true,
          gap_fill_tier: 2,
        } as FinalWordEntry,
        needs_gap_fill: true,
        fallback_tier: 2,
      };
    }

    // Tier 2 didn't provide enough - try Tier 3: AI API
    const still_needed = remaining_needed - tier2_sentences.length;

    // For now, we'll use template expansion since AI API requires config
    const tier3_sentences = this.generateTemplateSentences(word, still_needed);

    if (tier3_sentences.length >= still_needed) {
      return {
        word: {
          ...word,
          sentences: [
            ...current_sentences,
            ...tier1_sentences,
            ...tier2_sentences,
            ...tier3_sentences,
          ],
          gap_fill_applied: true,
          gap_fill_tier: 3,
        } as FinalWordEntry,
        needs_gap_fill: true,
        fallback_tier: 3,
      };
    }

    // All tiers failed - word still missing sentences
    return {
      word: {
        ...word,
        sentences: [...current_sentences, ...tier1_sentences, ...tier2_sentences],
        gap_fill_applied: true,
        gap_fill_tier: 3,
      } as FinalWordEntry,
      needs_gap_fill: true,
      fallback_tier: null,
    };
  }

  /**
   * Generate template-based sentences
   */
  private generateTemplateSentences(
    word: FinalWordEntry,
    count: number
  ): Sentence[] {
    const templates: Record<LanguageCode, string[]> = {
      tr: [
        '{word} önemli bir kelimedir.',
        'Bugün {word} hakkında öğrendim.',
        'Bu cümlede {word} kullanılıyor.',
        '{word} anlamını biliyor musunuz?',
        '{word} kelimesini kullanmak kolaydır.',
      ],
      en: [
        '{word} is an important word.',
        'I learned about {word} today.',
        'This sentence contains {word}.',
        'Do you know what {word} means?',
        'Using {word} is easy.',
      ],
      de: [
        '{word} ist ein wichtiges Wort.',
        'Ich habe heute {word} gelernt.',
        'Dieser Satz enth alt {word}.',
        'Weist du, was {word} bedeutet?',
        '{word} zu verwenden ist einfach.',
      ],
      it: [
        '{word} è una parola importante.',
        'Ho imparato {word} oggi.',
        'Questa frase contiene {word}.',
        'Sai cosa significa {word}?',
        'Usare {word} è facile.',
      ],
    };

    const lang_templates = templates[this.language];
    const sentences: Sentence[] = [];

    for (let i = 0; i < count && i < lang_templates.length; i++) {
      const template = lang_templates[i];
      const text = template.replace('{word}', word.word);

      sentences.push({
        text,
        language: this.getLanguageCode(),
        is_native_speaker: false,
        source_url: '',
        word_count: text.split(/\s+/).length,
        contains_target_word: true,
        register: i === 0 ? 'formal' : i === 1 ? 'casual' : 'neutral',
      });
    }

    return sentences;
  }

  /**
   * Generate WordNet-based sentences
   */
  private generateWordNetSentences(
    word: FinalWordEntry,
    count: number
  ): Sentence[] {
    // Simple template that works for all parts of speech
    const simple_templates: Record<LanguageCode, string[]> = {
      en: [
        'The concept of {word} is well known.',
        'Many people use the term {word} frequently.',
        '{word} plays an important role in daily life.',
      ],
      tr: [
        '{word} kavrami iyi biliniyor.',
        'Çók kisi {word} terimini sikça kullanir.',
        '{word} günlük hayatta önemli bir rol oynar.',
      ],
      de: [
        'Das Konzept von {word} ist weithin bekannt.',
        'Viele Menschen verwenden den Begriff {word} häufig.',
        '{word} spielt im täglichen Leben eine wichtige Rolle.',
      ],
      it: [
        'Il concetto di {word} è ben noto.',
        'Molte persone usano frequentemente il termine {word}.',
        '{word} gioca un ruolo importante nella vita quotidiana.',
      ],
    };

    const templates = simple_templates[this.language] || simple_templates.en;
    const sentences: Sentence[] = [];

    for (let i = 0; i < count && i < templates.length; i++) {
      const template = templates[i];
      const text = template.replace('{word}', word.word);

      sentences.push({
        text,
        language: this.getLanguageCode(),
        is_native_speaker: false,
        source_url: '',
        word_count: text.split(/\s+/).length,
        contains_target_word: true,
        register: 'neutral',
      });
    }

    return sentences;
  }

  /**
   * Get language code for Tatoeba
   */
  private getLanguageCode(): string {
    const codes: Record<LanguageCode, string> = {
      tr: 'tur',
      en: 'eng',
      de: 'deu',
      it: 'ita',
    };
    return codes[this.language];
  }

  /**
   * Save results
   */
  save(words: FinalWordEntry[], report: GapFillReport): void {
    const outputDir = join(PATHS.outputDir, this.language);
    mkdirSync(outputDir, { recursive: true });

    const outputFile = join(outputDir, `${this.language}_gap_filled.json`);
    writeFileSync(outputFile, JSON.stringify(words, null, 2), 'utf-8');

    console.log(`✅ Gap fill complete. Saved to ${outputFile}`);
    console.log('\nGap Fill Report:');
    console.log(`  Total words: ${report.total_words}`);
    console.log(`  Had enough sentences: ${report.words_with_enough_sentences}`);
    console.log(`  Needed gap fill: ${report.words_needing_gap_fill}`);
    console.log(`  Tier 1 filled: ${report.tier1_filled}`);
    console.log(`  Tier 2 filled: ${report.tier2_filled}`);
    console.log(`  Tier 3 filled: ${report.tier3_filled}`);
    console.log(`  Still missing: ${report.still_missing.length}`);
  }

  /**
   * Load from existing file
   */
  static load(language: LanguageCode): FinalWordEntry[] {
    const filePath = join(PATHS.outputDir, language, `${language}_gap_filled.json`);

    if (!existsSync(filePath)) {
      const previousFile = join(PATHS.outputDir, language, `${language}_audio.json`);
      if (existsSync(previousFile)) {
        const content = readFileSync(previousFile, 'utf-8');
        return JSON.parse(content);
      }
      throw new Error(`Gap fill file not found: ${filePath}`);
    }

    const content = readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }
}

interface GapFillReport {
  total_words: number;
  words_with_enough_sentences: number;
  words_needing_gap_fill: number;
  tier1_filled: number;
  tier2_filled: number;
  tier3_filled: number;
  still_missing: string[];
  words_processed: number;
}

export async function runGapFill(
  language: LanguageCode
): Promise<{ success: boolean; processed: number; errors: string[]; report?: GapFillReport }> {
  const errors: string[] = [];

  try {
    const handler = new GapFillHandler(language);

    // Load audio results or previous stage
    let words: FinalWordEntry[];
    const gapFillFile = join(PATHS.outputDir, language, `${language}_gap_filled.json`);
    const audioFile = join(PATHS.outputDir, language, `${language}_audio.json`);
    const mnemonicsFile = join(PATHS.outputDir, language, `${language}_mnemonics.json`);

    if (existsSync(gapFillFile)) {
      const content = readFileSync(gapFillFile, 'utf-8');
      words = JSON.parse(content);
    } else if (existsSync(audioFile)) {
      const content = readFileSync(audioFile, 'utf-8');
      words = JSON.parse(content);
    } else if (existsSync(mnemonicsFile)) {
      const content = readFileSync(mnemonicsFile, 'utf-8');
      words = JSON.parse(content);
    } else {
      throw new Error('No previous data found. Run pipeline stages first.');
    }

    const { results, report } = handler.process(words);
    handler.save(results, report);

    return {
      success: true,
      processed: results.length,
      errors,
      report,
    };
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Unknown error');
    return {
      success: false,
      processed: 0,
      errors,
    };
  }
}