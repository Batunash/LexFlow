/**
 * Stage 07: Mnemonic Generation
 *
 * Creates memory hooks from etymology and word history.
 * Helps learners remember words through etymology-based associations.
 */

import { join } from 'path';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { PATHS } from '../config/settings.js';
import type { LanguageCode, WordWithMnemonic, WordWithDistractors } from '../types/index.js';

export class MnemonicGenerator {
  private language: LanguageCode;

  constructor(language: LanguageCode) {
    this.language = language;
  }

  /**
   * Generate mnemonics for all words
   */
  generate(words: WordWithDistractors[]): WordWithMnemonic[] {
    console.log(`💡 Generating mnemonics for ${words.length} words...`);

    const results: WordWithMnemonic[] = words.map((word) => {
      const mnemonic = this.generateMnemonic(word);

      return {
        ...word,
        mnemonic_hint: mnemonic,
      };
    });

    return results;
  }

  /**
   * Generate mnemonic for a single word
   */
  private generateMnemonic(word: WordWithDistractors): string | undefined {
    // 1. Try to use etymology if available
    if (word.etymology) {
      const etymologyMnemonic = this.parseEtymology(word.etymology, word.word);
      if (etymologyMnemonic) return etymologyMnemonic;
    }

    // 2. Generate sound-based mnemonic
    const soundMnemonic = this.generateSoundMnemonic(word.word);
    if (soundMnemonic) return soundMnemonic;

    // 3. Generate meaning association
    const meaningMnemonic = this.generateMeaningAssociation(word.word);
    if (meaningMnemonic) return meaningMnemonic;

    return undefined;
  }

  /**
   * Parse etymology and create memory hook
   */
  private parseEtymology(etymology: string, _word: string): string | undefined {
    // Extract root information
    const latinMatch = etymology.match(/from\s+Latin\s+['"]?(\w+)['"]?/i);
    const greekMatch = etymology.match(/from\s+Greek\s+['"]?(\w+)['"]?/i);
    const meaningMatch = etymology.match(/meaning\s+['"]?([^.'"]+)['"]?/i);

    if (latinMatch || greekMatch) {
      const origin = latinMatch ? 'Latin' : 'Greek';
      const root = latinMatch?.[1] || greekMatch?.[1] || '';

      if (meaningMatch) {
        const meaning = meaningMatch[1].toLowerCase();
        const shortMeaning = meaning.length > 30 ? meaning.slice(0, 27) + '...' : meaning;
        return `From ${origin} "${root}" meaning "${shortMeaning}"`;
      }

      return `From ${origin} "${root}"`;
    }

    // Check for compound word patterns
    const compoundMatch = etymology.match(/from\s+(\w+)\s+and\s+(\w+)/i);
    if (compoundMatch) {
      return `Combines "${compoundMatch[1]}" + "${compoundMatch[2]}"`;
    }

    // Check for cognates
    const cognateMatch = etymology.match(/cognate\s+with\s+['"]?([^.'"]+)['"]?/i);
    if (cognateMatch) {
      return `Related to "${cognateMatch[1]}" in other languages`;
    }

    return undefined;
  }

  /**
   * Generate sound-based mnemonic
   */
  private generateSoundMnemonic(_word: string): string | undefined {
    const rhymes: Record<string, string[]> = {
      // Common English rhymes
      at: ['cat', 'bat', 'hat', 'mat', 'sat', 'flat'],
      book: ['look', 'cook', 'nook', 'took', 'hook'],
      day: ['way', 'say', 'play', 'stay', 'gray', 'ray'],
      good: ['food', 'mood', 'hood', 'wood', 'stud'],
      time: ['rhyme', 'chime', 'dime', 'climb', 'prime'],
      mind: ['find', 'kind', 'blind', 'behind', 'wind'],
      heart: ['start', 'part', 'art', 'cart', 'dart'],
      eye: ['sky', 'high', 'my', 'try', 'fly', 'why'],
      love: ['dove', 'above', 'glove', 'shove'],
      fear: ['near', 'dear', 'hear', 'peace', 'clear'],
    };

    const lowerWord = _word.toLowerCase();

    // Find rhymes
    for (const [pattern, rhymeWords] of Object.entries(rhymes)) {
      if (lowerWord.toLowerCase().endsWith(pattern)) {
        const rhyme = rhymeWords[Math.floor(Math.random() * rhymeWords.length)];
        return `Sounds like "${rhyme}"`;
      }
    }

    // Look for similar-sounding words
    const soundAlikes: Record<string, string> = {
      peculiar: 'pick you liar',
      sustainable: 'sustain a bull',
      comprehensive: 'com preh end she',
      significantly: 'significant lee',
      intellectual: 'intel lect ual',
      magnificent: 'magnificent ant',
      wonderful: 'wonder full',
      beautiful: 'beauty full',
      terrible: 'ter rible',
      incredible: 'in credible',
    };

    for (const [target, mnemonic] of Object.entries(soundAlikes)) {
      if (lowerWord === target.toLowerCase()) {
        return `Think "${mnemonic}"`;
      }
    }

    return undefined;
  }

  /**
   * Generate meaning-based association
   */
  private generateMeaningAssociation(word: string): string | undefined {
    // Simple associations for common word patterns
    const associations: Record<string, string[]> = {
      // Prefix-based
      un: ['un- means "not" (unhappy = not happy)'],
      re: ['re- means "again" (redo = do again)'],
      pre: ['pre- means "before" (preview = view before)'],
      dis: ['dis- means "not" (dislike = not like)'],
      mis: ['mis- means "wrong" (misunderstand = understand wrong)'],

      // Suffix-based
      ern: ['-ern means "related to" (northern = related to north)'],
      ish: ['-ish means "somewhat" (greenish = somewhat green)'],
      ful: ['ful means "full of" (beautiful = full of beauty)'],
      less: ['less means "without" (careless = without care)'],

      // Compound patterns
      over: ['over- means "too much" (overload = too much load)'],
      under: ['under- means "too little" (underdose = too little dose)'],
    };

    const lowerWord = word.toLowerCase();

    for (const [pattern, assoc] of Object.entries(associations)) {
      if (lowerWord.startsWith(pattern) && lowerWord.length > pattern.length + 2) {
        return assoc[0];
      }
    }

    return undefined;
  }

  /**
   * Save results to file
   */
  save(words: WordWithMnemonic[]): void {
    const outputDir = join(PATHS.outputDir, this.language);
    mkdirSync(outputDir, { recursive: true });

    const outputFile = join(outputDir, `${this.language}_mnemonics.json`);
    writeFileSync(outputFile, JSON.stringify(words, null, 2), 'utf-8');

    // Count mnemonics generated
    const mnemonicCount = words.filter((w) => w.mnemonic_hint).length;
    console.log(
      `✅ Saved ${words.length} word entries (${mnemonicCount} with mnemonics) to ${outputFile}`
    );
  }

  /**
   * Load from existing file
   */
  static load(language: LanguageCode): WordWithMnemonic[] {
    const filePath = join(PATHS.outputDir, language, `${language}_mnemonics.json`);

    if (!existsSync(filePath)) {
      const previousFile = join(PATHS.outputDir, language, `${language}_distractors.json`);
      if (existsSync(previousFile)) {
        const content = readFileSync(previousFile, 'utf-8');
        return JSON.parse(content);
      }
      throw new Error(`Mnemonics file not found: ${filePath}`);
    }

    const content = readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }
}

export async function runMnemonicGeneration(
  language: LanguageCode
): Promise<{ success: boolean; generated: number; errors: string[] }> {
  const errors: string[] = [];

  try {
    const generator = new MnemonicGenerator(language);

    // Load from mnemonics or distractors file
    let words: WordWithMnemonic[];
    try {
      words = MnemonicGenerator.load(language);
    } catch {
      const distractorsFile = join(PATHS.outputDir, language, `${language}_distractors.json`);
      const slangFile = join(PATHS.outputDir, language, `${language}_slang.json`);
      const classifiedFile = join(PATHS.outputDir, language, `${language}_classified.json`);

      if (existsSync(distractorsFile)) {
        const content = readFileSync(distractorsFile, 'utf-8');
        words = JSON.parse(content);
      } else if (existsSync(slangFile)) {
        const content = readFileSync(slangFile, 'utf-8');
        words = JSON.parse(content);
      } else if (existsSync(classifiedFile)) {
        const content = readFileSync(classifiedFile, 'utf-8');
        words = JSON.parse(content);
      } else {
        throw new Error(
          'No previous data found. Run pipeline stages up to classify first.'
        );
      }
    }

    const results = generator.generate(words);
    generator.save(results);

    return {
      success: true,
      generated: results.length,
      errors,
    };
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Unknown error');
    return {
      success: false,
      generated: 0,
      errors,
    };
  }
}