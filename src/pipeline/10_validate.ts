/**
 * Stage 10: Validation
 *
 * Validates all generated content with rule-based checks.
 * Rejects entries that fail critical validation rules.
 */

import { join } from 'path';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { PATHS, VALIDATION_RULES, PIPELINE_CONFIG } from '../config/settings.js';
import type {
  LanguageCode,
  WordWithValidation,
  ValidationIssue,
  FinalWordEntry,
} from '../types/index.js';

type ValidationResult = {
  isValid: boolean;
  issues: ValidationIssue[];
};

export class ContentValidator {
  private language: LanguageCode;

  constructor(language: LanguageCode) {
    this.language = language;
  }

  /**
   * Validate all words
   */
  validate(words: FinalWordEntry[]): {
    results: WordWithValidation[];
    stats: ValidationStats;
  } {
    console.log(`✓ Validating ${words.length} words...`);

    const results: WordWithValidation[] = [];
    const stats: ValidationStats = {
      total: words.length,
      passed: 0,
      failed: 0,
      warnings: 0,
      errors: 0,
      issues_by_rule: {},
    };

    for (const word of words) {
      const validation = this.validateWord(word);

      const result: WordWithValidation = {
        ...word,
        validation_status: validation.isValid ? 'passed' : 'failed',
        validation_errors: validation.issues,
      };

      results.push(result);

      if (validation.isValid) {
        stats.passed++;
      } else {
        stats.failed++;
      }

      // Count issues by rule
      for (const issue of validation.issues) {
        stats.warnings++;
        stats.errors++;

        if (!stats.issues_by_rule[issue.rule]) {
          stats.issues_by_rule[issue.rule] = 0;
        }
        stats.issues_by_rule[issue.rule]++;
      }
    }

    console.log(`✓ Validation complete:`);
    console.log(`  Passed: ${stats.passed} (${((stats.passed / stats.total) * 100).toFixed(1)}%)`);
    console.log(`  Failed: ${stats.failed} (${((stats.failed / stats.total) * 100).toFixed(1)}%)`);
    console.log(`  Total issues: ${stats.errors + stats.warnings}`);

    return { results, stats };
  }

  /**
   * Validate a single word entry
   */
  private validateWord(word: FinalWordEntry): ValidationResult {
    const issues: ValidationIssue[] = [];

    // Rule 1: Minimum sentences
    if (word.sentences.length < VALIDATION_RULES.minSentences) {
      issues.push({
        rule: 'minimum_sentences',
        severity: 'error',
        message: `Word has only ${word.sentences.length} sentences, minimum is ${VALIDATION_RULES.minSentences}`,
        field: 'sentences',
      });
    }

    // Rule 2: Definition present
    if (!word.definitions || word.definitions.length === 0) {
      issues.push({
        rule: 'definition_present',
        severity: 'warning',
        message: 'Word has no definitions',
        field: 'definitions',
      });
    }

    // Rule 3: IPA present
    if (!word.pronunciation_ipa || word.pronunciation_ipa.length === 0) {
      issues.push({
        rule: 'ipa_present',
        severity: 'warning',
        message: 'Word has no IPA pronunciation',
        field: 'pronunciation_ipa',
      });
    }

    // Rule 4: Audio URL present
    if (!word.audio_url || word.audio_url.length === 0) {
      issues.push({
        rule: 'audio_present',
        severity: 'error',
        message: 'Word has no audio URL',
        field: 'audio_url',
      });
    }

    // Rule 5: Distractor count
    if (!word.distractors || word.distractors.length !== PIPELINE_CONFIG.distractorCount) {
      issues.push({
        rule: 'distractor_count',
        severity: 'error',
        message: `Expected ${PIPELINE_CONFIG.distractorCount} distractors, got ${word.distractors?.length || 0}`,
        field: 'distractors',
      });
    }

    // Rule 6: Register distribution
    if (word.sentences.length >= 2) {
      const registers = word.sentences.map((s) => s.register);
      const hasFormal = registers.some((r) => r === 'formal');
      const hasCasual = registers.some((r) => r === 'casual' || r === 'neutral');

      if (!hasFormal || !hasCasual) {
        issues.push({
          rule: 'register_distribution',
          severity: 'warning',
          message: 'Sentences should have variety: 1 formal + 1 casual/neutral',
          field: 'sentences',
        });
      }
    }

    // Rule 7: Sentence length
    for (const sentence of word.sentences) {
      if (sentence.word_count < PIPELINE_CONFIG.minSentenceLength) {
        issues.push({
          rule: 'sentence_length_min',
          severity: 'warning',
          message: `Sentence has only ${sentence.word_count} words, minimum is ${PIPELINE_CONFIG.minSentenceLength}`,
          field: `sentences[${sentence.text.substring(0, 20)}...]`,
        });
      }

      if (sentence.word_count > PIPELINE_CONFIG.maxSentenceLength) {
        issues.push({
          rule: 'sentence_length_max',
          severity: 'warning',
          message: `Sentence has ${sentence.word_count} words, maximum is ${PIPELINE_CONFIG.maxSentenceLength}`,
          field: `sentences[${sentence.text.substring(0, 20)}...]`,
        });
      }
    }

    // Rule 8: Target word present in all sentences
    for (const sentence of word.sentences) {
      if (!sentence.contains_target_word) {
        const sentenceText = sentence.text.substring(0, 30);
        issues.push({
          rule: 'target_word_present',
          severity: 'error',
          message: `Target word "${word.word}" not found in sentence: "${sentenceText}..."`,
          field: `sentences[${sentenceText}]`,
        });
      }
    }

    // Rule 9: Required fields
    for (const field of VALIDATION_RULES.requiredFields) {
      const value = (word as any)[field];
      if (value === undefined || value === null || value === '') {
        issues.push({
          rule: 'required_field',
          severity: 'error',
          message: `Required field "${field}" is missing or empty`,
          field,
        });
      }
    }

    // Rule 10: Word ID present
    if (!word.word_id) {
      issues.push({
        rule: 'word_id_present',
        severity: 'error',
        message: 'Word has no ID',
        field: 'word_id',
      });
    }

    // Rule 11: Frequency rank valid
    if (
      !word.frequency_rank ||
      word.frequency_rank < 1 ||
      word.frequency_rank > 2000
    ) {
      issues.push({
        rule: 'frequency_rank_valid',
        severity: 'error',
        message: `Frequency rank ${word.frequency_rank} is out of valid range (1-2000)`,
        field: 'frequency_rank',
      });
    }

    return {
      isValid: issues.filter((i) => i.severity === 'error').length === 0,
      issues,
    };
  }

  /**
   * Save validated results
   */
  save(results: WordWithValidation[], stats: ValidationStats): void {
    const outputDir = join(PATHS.outputDir, this.language);
    mkdirSync(outputDir, { recursive: true });

    const outputFile = join(outputDir, `${this.language}_validated.json`);
    writeFileSync(outputFile, JSON.stringify(results, null, 2), 'utf-8');

    console.log(`✓ Saved ${results.length} validated word entries to ${outputFile}`);

    // Save validation report
    const reportFile = join(outputDir, `${this.language}_validation_report.json`);
    const report = {
      language: this.language,
      timestamp: new Date().toISOString(),
      stats,
      pass_rate: stats.passed / stats.total,
    };
    writeFileSync(reportFile, JSON.stringify(report, null, 2), 'utf-8');

    console.log(`✓ Saved validation report to ${reportFile}`);
  }

  /**
   * Load from existing file
   */
  static load(language: LanguageCode): WordWithValidation[] {
    const filePath = join(PATHS.outputDir, language, `${language}_validated.json`);

    if (!existsSync(filePath)) {
      const previousFile = join(PATHS.outputDir, language, `${language}_gap_filled.json`);
      const audioFile = join(PATHS.outputDir, language, `${language}_audio.json`);

      if (existsSync(previousFile)) {
        const content = readFileSync(previousFile, 'utf-8');
        return JSON.parse(content);
      }

      if (existsSync(audioFile)) {
        const content = readFileSync(audioFile, 'utf-8');
        return JSON.parse(content);
      }

      throw new Error(`Validated file not found: ${filePath}`);
    }

    const content = readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }
}

interface ValidationStats {
  total: number;
  passed: number;
  failed: number;
  warnings: number;
  errors: number;
  issues_by_rule: Record<string, number>;
}

export async function runValidation(
  language: LanguageCode
): Promise<{
  success: boolean;
  validated: number;
  errors: string[];
  stats?: ValidationStats;
}> {
  const validationErrors: string[] = [];

  try {
    const validator = new ContentValidator(language);

    // Load from validated or previous stage
    let words: FinalWordEntry[];
    const validatedFile = join(PATHS.outputDir, language, `${language}_validated.json`);
    const gapFillFile = join(PATHS.outputDir, language, `${language}_gap_filled.json`);
    const audioFile = join(PATHS.outputDir, language, `${language}_audio.json`);

    if (existsSync(validatedFile)) {
      const content = readFileSync(validatedFile, 'utf-8');
      words = JSON.parse(content);
    } else if (existsSync(gapFillFile)) {
      const content = readFileSync(gapFillFile, 'utf-8');
      words = JSON.parse(content);
    } else if (existsSync(audioFile)) {
      const content = readFileSync(audioFile, 'utf-8');
      words = JSON.parse(content);
    } else {
      throw new Error(
        'No previous data found. Run pipeline stages up to gap-fill first.'
      );
    }

    const { results, stats } = validator.validate(words);
    validator.save(results, stats);

    return {
      success: true,
      validated: results.length,
      errors: validationErrors,
      stats,
    };
  } catch (error) {
    validationErrors.push(error instanceof Error ? error.message : 'Unknown error');
    return {
      success: false,
      validated: 0,
      errors: validationErrors,
    };
  }
}