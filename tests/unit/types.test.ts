/**
 * Unit tests for TypeScript types and data structures
 */

import { describe, it, expect } from 'vitest';
import type {
  LanguageCode,
  WordEntry,
  Sentence,
  FinalWordEntry,
  SentenceRegister
} from '../../pipeline/src/types/index.js';

describe('Type Interfaces', () => {
  describe('LanguageCode', () => {
    it('validates Turkish language code', () => {
      const lang: LanguageCode = 'tr';
      expect(lang).toBe('tr');
    });

    it('validates English language code', () => {
      const lang: LanguageCode = 'en';
      expect(lang).toBe('en');
    });

    it('validates German language code', () => {
      const lang: LanguageCode = 'de';
      expect(lang).toBe('de');
    });

    it('validates Italian language code', () => {
      const lang: LanguageCode = 'it';
      expect(lang).toBe('it');
    });
  });

  describe('SentenceRegister', () => {
    it('validates all register types', () => {
      const registers: SentenceRegister[] = [
        'formal',
        'neutral',
        'casual',
        'slang',
        'vulgar',
      ];
      expect(registers).toHaveLength(5);
    });
  });
});

describe('WordEntry Structure', () => {
  it('creates valid word entry', () => {
    const word: WordEntry = {
      word_id: 'test-uuid-123',
      word: 'test',
      frequency_rank: 1,
      part_of_speech: ['noun', 'verb'],
      language_code: 'en',
    };

    expect(word.word).toBe('test');
    expect(word.frequency_rank).toEqual(1);
    expect(word.part_of_speech).toContain('noun');
    expect(word.language_code).toBe('en');
  });

  it('validates frequency rank range', () => {
    const validWord: WordEntry = {
      word_id: 'test-uuid',
      word: 'test',
      frequency_rank: 1000,
      part_of_speech: ['noun'],
      language_code: 'tr',
    };

    expect(validWord.frequency_rank).toBeGreaterThanOrEqual(1);
    expect(validWord.frequency_rank).toBeLessThanOrEqual(2000);
  });
});

describe('Sentence Structure', () => {
  it('creates valid sentence', () => {
    const sentence: Sentence = {
      text: 'This is a test sentence.',
      language: 'eng',
      is_native_speaker: true,
      source_url: 'https://tatoeba.org/sentences/show/123',
      word_count: 6,
      contains_target_word: true,
      register: 'neutral',
    };

    expect(sentence.text).toBe('This is a test sentence.');
    expect(sentence.is_native_speaker).toBe(true);
    expect(sentence.word_count).toBe(6);
    expect(sentence.register).toBe('neutral');
  });

  it('validates sentence length requirements', () => {
    const shortSentence: Sentence = {
      text: 'Short.',
      language: 'eng',
      is_native_speaker: false,
      source_url: '',
      word_count: 1,
      contains_target_word: true,
      register: 'neutral',
    };

    const longSentence: Sentence = {
      text: 'This is a very long sentence that exceeds the maximum length requirements for the vocabulary learning system.',
      language: 'eng',
      is_native_speaker: true,
      source_url: '',
      word_count: 20,
      contains_target_word: true,
      register: 'formal',
    };

    const validSentence: Sentence = {
      text: 'This is a medium length sentence here.',
      language: 'eng',
      is_native_speaker: true,
      source_url: '',
      word_count: 8,
      contains_target_word: true,
      register: 'casual',
    };

    expect(shortSentence.word_count).toBeLessThan(8);
    expect(longSentence.word_count).toBeGreaterThan(15);
    expect(validSentence.word_count).toBeGreaterThanOrEqual(8);
    expect(validSentence.word_count).toBeLessThanOrEqual(15);
  });
});

describe('Data Validation', () => {
  it('validates word has required fields', () => {
    const incompleteWord: Partial<WordEntry> = {
      word_id: 'test',
      word: 'test',
    };

    expect(incompleteWord.frequency_rank).toBeUndefined();
    expect(incompleteWord.part_of_speech).toBeUndefined();
    expect(incompleteWord.language_code).toBeUndefined();
  });

  it('validates final word entry has all fields', () => {
    const finalWord: FinalWordEntry = {
      word_id: 'test-uuid',
      word: 'test',
      frequency_rank: 100,
      part_of_speech: ['noun'],
      language_code: 'en',
      definitions: [{ language: 'tr', text: 'test kelimesi' }],
      pronunciation_ipa: '/test/',
      sentences: [],
      distractors: ['a', 'b', 'c', 'd'],
      audio_url: '/audio/test.mp3',
      sentence_audio_urls: [],
      validation_status: 'passed',
      validation_errors: [],
      difficulty_default: 5.0,
      tags: ['test', 'basic'],
      content_version: 1,
      gap_fill_applied: false,
      gap_fill_tier: null,
    };

    expect(finalWord.validation_status).toBe('passed');
    expect(finalWord.distractors).toHaveLength(4);
    expect(finalWord.content_version).toBe(1);
  });
});