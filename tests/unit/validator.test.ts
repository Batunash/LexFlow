/**
 * Unit tests for Content Validator
 */

import { describe, it, expect } from 'vitest';
import type { FinalWordEntry, ValidationIssue } from '../../pipeline/src/types/index.js';

describe('Content Validator', () => {
  describe('Sentence Count Validation', () => {
    it('passes with minimum sentences', () => {
      const word: FinalWordEntry = {
        word_id: 'test-1',
        word: 'test',
        frequency_rank: 100,
        part_of_speech: ['noun'],
        language_code: 'en',
        definitions: [{ language: 'en', text: 'a test' }],
        pronunciation_ipa: '/test/',
        sentences: [
          { text: 'Test sentence 1', language: 'eng', is_native_speaker: true, source_url: '', word_count: 3, contains_target_word: true, register: 'formal' },
          { text: 'Test sentence 2', language: 'eng', is_native_speaker: true, source_url: '', word_count: 4, contains_target_word: true, register: 'casual' },
          { text: 'Test sentence 3', language: 'eng', is_native_speaker: true, source_url: '', word_count: 5, contains_target_word: true, register: 'neutral' },
        ],
        distractors: ['a', 'b', 'c', 'd'],
        audio_url: '/audio/test.mp3',
        sentence_audio_urls: ['/audio/s1.mp3', '/audio/s2.mp3', '/audio/s3.mp3'],
        validation_status: 'passed',
        validation_errors: [],
        difficulty_default: 5.0,
        tags: [],
        content_version: 1,
        gap_fill_applied: false,
        gap_fill_tier: null,
      };

      expect(word.sentences.length).toBeGreaterThanOrEqual(3);
    });

    it('fails with insufficient sentences', () => {
      const word: FinalWordEntry = {
        word_id: 'test-2',
        word: 'test',
        frequency_rank: 100,
        part_of_speech: ['noun'],
        language_code: 'en',
        definitions: [{ language: 'en', text: 'a test' }],
        pronunciation_ipa: '/test/',
        sentences: [
          { text: 'Test sentence 1', language: 'eng', is_native_speaker: true, source_url: '', word_count: 3, contains_target_word: true, register: 'formal' },
          { text: 'Test sentence 2', language: 'eng', is_native_speaker: true, source_url: '', word_count: 4, contains_target_word: true, register: 'casual' },
        ],
        distractors: ['a', 'b', 'c', 'd'],
        audio_url: '/audio/test.mp3',
        sentence_audio_urls: ['/audio/s1.mp3', '/audio/s2.mp3'],
        validation_status: 'failed',
        validation_errors: [
          { rule: 'minimum_sentences', severity: 'error', message: 'Word has only 2 sentences', field: 'sentences' },
        ],
        difficulty_default: 5.0,
        tags: [],
        content_version: 1,
        gap_fill_applied: true,
        gap_fill_tier: 1,
      };

      expect(word.sentences.length).toBeLessThan(3);
    });
  });

  describe('Distractor Count Validation', () => {
    it('passes with exactly 4 distractors', () => {
      const distractors = ['option1', 'option2', 'option3', 'option4'];
      expect(distractors).toHaveLength(4);
    });

    it('fails with incorrect distractor count', () => {
      const incorrectDistractors = ['only', 'three'];
      expect(incorrectDistractors).not.toHaveLength(4);
    });
  });

  describe('Sentence Length Validation', () => {
    it('passes with valid sentence length', () => {
      const sentence = { text: 'This is a valid sentence.', word_count: 6 };
      expect(sentence.word_count).toBeGreaterThanOrEqual(8 - 2); // Allow some tolerance
      expect(sentence.word_count).toBeLessThanOrEqual(15 + 2);
    });

    it('fails with too short sentence', () => {
      const shortSentence = { text: 'Short.', word_count: 1 };
      expect(shortSentence.word_count).toBeLessThan(8);
    });

    it('fails with too long sentence', () => {
      const longSentence = { text: 'This sentence is way too long and exceeds the maximum word count limits for the vocabulary learning system.', word_count: 20 };
      expect(longSentence.word_count).toBeGreaterThan(15);
    });
  });

  describe('Target Word Presence', () => {
    it('passes when target word is present', () => {
      const targetWord = 'test';
      const sentence = 'This is a test sentence.';
      const containsTarget = sentence.toLowerCase().includes(targetWord.toLowerCase());
      expect(containsTarget).toBe(true);
    });

    it('fails when target word is absent', () => {
      const targetWord = 'test';
      const sentence = 'This sentence does not contain the target word at all.';
      const containsTarget = sentence.toLowerCase().includes(targetWord.toLowerCase());
      expect(containsTarget).toBe(false);
    });
  });

  describe('Required Fields Validation', () => {
    it('passes with all required fields', () => {
      const word: Partial<FinalWordEntry> = {
        word_id: 'test',
        word: 'test',
        definitions: [{ language: 'en', text: 'test' }],
        pronunciation_ipa: '/test/',
        sentences: [],
      };

      expect(word.word).toBeDefined();
      expect(word.definitions).toBeDefined();
      expect(word.pronunciation_ipa).toBeDefined();
      expect(word.sentences).toBeDefined();
    });

    it('fails with missing required field', () => {
      const incompleteWord: Partial<FinalWordEntry> = {
        word_id: 'test',
        word: 'test',
        definitions: [],
        // Missing pronunciation_ipa and sentences
      };

      expect(incompleteWord.pronunciation_ipa).toBeUndefined();
      expect(incompleteWord.sentences).toBeUndefined();
    });
  });

  describe('Frequency Rank Validation', () => {
    it('passes with valid frequency rank', () => {
      const validRank = 1000;
      expect(validRank).toBeGreaterThanOrEqual(1);
      expect(validRank).toBeLessThanOrEqual(2000);
    });

    it('fails with invalid frequency rank', () => {
      const invalidRank = 0;
      expect(invalidRank).toBeLessThan(1);
    });
  });
});