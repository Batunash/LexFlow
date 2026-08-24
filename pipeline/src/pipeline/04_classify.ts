/**
 * Stage 04: Sentence Classification
 *
 * Classifies sentences by register: formal, neutral, casual, slang, vulgar.
 * Uses rule-based detection (no AI required).
 */

import { join } from 'path';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { PATHS } from '../config/settings.js';
import type { LanguageCode, WordWithSentences, SentenceRegister } from '../types/index.js';

// Slang word patterns for detection
const SLANG_PATTERNS = [
  /\b(bro|brotha|sista|fam|homie|dude|man|cool|lit|fire|sick|tight|valid|bet|op|snack|period|goat)\b/i,
  /\b(damn|hell|shit|fuck|bitch|ass|bastard|crap|piss|wtf|bm|asl)\b/i,
  /\b(bffa|lol|lmao|rofl|omg|brb|tbh|imo|ikr|fomo)\b/i,
];

const FORMAL_INDICATORS = [
  /\b(therefore|moreover|furthermore|consequently|otherwise|however|nevertheless|meanwhile|thus|hence)\b/i,
  /\b(shall|ought|must|henceforth|herein|thereof|whereas|although|whereby)\b/i,
];

const CASUAL_INDICATORS = [
  /'/, // Apostrophe indicates contraction
  /\b(Don't|Can't|Won't|Shouldn't|Wouldn't|Isn't|Aren't|Wasn't|Ain't|Gonna|Wann|Gotta)\b/i,
  /\b(ok|yeah|nah|um|uh|like|you know|I mean) \b/i,
];

const CONTRACTION_PATTERNS = [
  /n't/,
  /'s\b/,
  /'re\b/,
  /'ve\b/,
  /'ll\b/,
  /'d\b/,
  /'m\b/,
];

export class SentenceClassifier {
  private language: LanguageCode;

  constructor(language: LanguageCode) {
    this.language = language;
  }

  /**
   * Classify all sentences for all words
   */
  classify(words: WordWithSentences[]): WordWithSentences[] {
    console.log(`🏷️  Classifying sentences for ${words.length} words...`);

    const results: WordWithSentences[] = words.map((word) => {
      const classifiedSentences = word.sentences.map((sentence) => ({
        ...sentence,
        register: this.classifySentence(sentence.text),
      }));

      return {
        ...word,
        sentences: classifiedSentences,
      };
    });

    return results;
  }

  /**
   * Classify a single sentence
   */
  classifySentence(text: string): SentenceRegister {
    // Check for vulgar language
    if (this.containsVulgar(text)) {
      return 'vulgar';
    }

    // Check for slang
    if (this.containsSlang(text)) {
      return 'slang';
    }

    // Check for formal indicators
    if (this.containsFormal(text)) {
      return 'formal';
    }

    // Check for casual indicators
    if (this.containsCasual(text)) {
      return 'casual';
    }

    return 'neutral';
  }

  /**
   * Check for vulgar language
   */
  private containsVulgar(text: string): boolean {
    const vulgarWords = [
      /\b(fuck|shit|crap|bitch|bastard|ass|asshole|dick|pussy|cunt|whore|cock|piss|dammit|bastard)\b/i,
    ];

    return vulgarWords.some((pattern) => pattern.test(text));
  }

  /**
   * Check for slang language
   */
  private containsSlang(text: string): boolean {
    return SLANG_PATTERNS.some((pattern) => pattern.test(text));
  }

  /**
   * Check for formal language indicators
   */
  private containsFormal(text: string): boolean {
    return FORMAL_INDICATORS.some((pattern) => pattern.test(text));
  }

  /**
   * Check for casual language indicators
   */
  private containsCasual(text: string): boolean {
    // Check for contractions
    const hasContraction = CONTRACTION_PATTERNS.some((pattern) => pattern.test(text));
    if (hasContraction) return true;

    // Check for casual phrases
    const hasCasualPhrase = CASUAL_INDICATORS.some((pattern) => pattern.test(text));
    if (hasCasualPhrase) return true;

    // Additional casual detection: common informal words and sentence starters
    const casualWords = ['yeah', 'nah', 'yep', 'nope', 'ok', 'okay', 'hey', 'hi', 'well', 'like', 'just', 'actually', 'basically', 'literally'];
    const lowerText = text.toLowerCase();
    const hasCasualWord = casualWords.some(word => lowerText.includes(word));
    if (hasCasualWord) return true;

    return false;
  }

  /**
   * Ensure register distribution (at least 1 formal + 1 casual)
   */
  ensureDistribution(words: WordWithSentences[]): WordWithSentences[] {
    for (const word of words) {
      const registers = word.sentences.map((s) => s.register);

      let hasFormal = registers.some((r) => r === 'formal');
      let hasCasual = registers.some((r) => r === 'casual');

      if (!hasFormal || !hasCasual) {
        // Re-assign based on sentence position
        for (let i = 0; i < word.sentences.length; i++) {
          if (!hasFormal && i === 0) {
            word.sentences[i].register = 'formal';
            hasFormal = true;
          } else if (!hasCasual && i === 1) {
            word.sentences[i].register = 'casual';
            hasCasual = true;
          }
        }
      }
    }

    return words;
  }

  /**
   * Save classified results
   */
  save(words: WordWithSentences[]): void {
    const outputDir = join(PATHS.outputDir, this.language);
    mkdirSync(outputDir, { recursive: true });

    const outputFile = join(outputDir, `${this.language}_classified.json`);
    writeFileSync(outputFile, JSON.stringify(words, null, 2), 'utf-8');

    console.log(`✅ Saved ${words.length} classified word entries to ${outputFile}`);

    // Print distribution stats
    const stats = this.calculateStats(words);
    console.log('\nRegister Distribution:');
    console.log(`  Formal: ${stats.formal}`);
    console.log(`  Neutral: ${stats.neutral}`);
    console.log(`  Casual: ${stats.casual}`);
    console.log(`  Slang: ${stats.slang}`);
    console.log(`  Vulgar: ${stats.vulgar}`);
  }

  private calculateStats(words: WordWithSentences[]): Record<SentenceRegister, number> {
    const stats: Record<SentenceRegister, number> = {
      formal: 0,
      neutral: 0,
      casual: 0,
      slang: 0,
      vulgar: 0,
    };

    for (const word of words) {
      for (const sentence of word.sentences) {
        stats[sentence.register]++;
      }
    }

    return stats;
  }

  /**
   * Load from existing file
   */
  static load(language: LanguageCode): WordWithSentences[] {
    const filePath = join(PATHS.outputDir, language, `${language}_classified.json`);

    if (!existsSync(filePath)) {
      const sentencePath = join(PATHS.outputDir, language, `${language}_sentences.json`);
      if (existsSync(sentencePath)) {
        // Load from sentences file
        const content = readFileSync(sentencePath, 'utf-8');
        return JSON.parse(content);
      }
      throw new Error(`Classified file not found: ${filePath}`);
    }

    const content = readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }
}

export async function runSentenceClassification(
  language: LanguageCode
): Promise<{ success: boolean; classified: number; errors: string[] }> {
  const errors: string[] = [];

  try {
    const classifier = new SentenceClassifier(language);

    // Load from classified or sentences file
    let words: WordWithSentences[];
    try {
      words = SentenceClassifier.load(language);
    } catch {
      const sentencesFile = join(PATHS.outputDir, language, `${language}_sentences.json`);
      if (!existsSync(sentencesFile)) {
        throw new Error(`Sentences file not found. Run 03_sentences.ts first.`);
      }
      const content = readFileSync(sentencesFile, 'utf-8');
      words = JSON.parse(content);
    }

    const classified = classifier.classify(words);
    classifier.ensureDistribution(classified);
    classifier.save(classified);

    return {
      success: true,
      classified: classified.length,
      errors,
    };
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Unknown error');
    return {
      success: false,
      classified: 0,
      errors,
    };
  }
}