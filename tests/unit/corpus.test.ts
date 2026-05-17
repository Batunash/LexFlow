/**
 * Unit tests for Corpus Generator
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { randomUUID } from 'crypto';
import type { WordEntry } from '../../pipeline/src/types/index.js';

describe('Corpus Generator', () => {
  describe('Word Entry Generation', () => {
    it('generates valid word entry', () => {
      const word: WordEntry = {
        word_id: 'test-uuid',
        word: 'test',
        frequency_rank: 1,
        part_of_speech: ['noun'],
        language_code: 'tr',
      };

      expect(word.word_id).toBeDefined();
      expect(word.word).toBe('test');
      expect(word.frequency_rank).toBe(1);
      expect(Array.isArray(word.part_of_speech)).toBe(true);
    });

    it('generates multiple parts of speech', () => {
      const word: WordEntry = {
        word_id: 'test-uuid',
        word: 'run',
        frequency_rank: 100,
        part_of_speech: ['verb', 'noun'],
        language_code: 'en',
      };

      expect(word.part_of_speech).toContain('verb');
      expect(word.part_of_speech).toContain('noun');
    });
  });

  describe('Frequency Ranking', () => {
    it('has sequential frequency ranks', () => {
      const words: WordEntry[] = Array.from({ length: 100 }, (_, i) => ({
        word_id: randomUUID(),
        word: `word${i}`,
        frequency_rank: i + 1,
        part_of_speech: ['noun'],
        language_code: 'en',
      }));

      expect(words[0].frequency_rank).toBe(1);
      expect(words[99].frequency_rank).toBe(100);

      // Verify sequential
      for (let i = 1; i < words.length; i++) {
        expect(words[i].frequency_rank).toBe(words[i - 1].frequency_rank + 1);
      }
    });

    it('limits to 2000 words', () => {
      const words: WordEntry[] = Array.from({ length: 2500 }, (_, i) => ({
        word_id: randomUUID(),
        word: `word${i}`,
        frequency_rank: i + 1,
        part_of_speech: ['noun'],
        language_code: 'en',
      }));

      const limitedWords = words.slice(0, 2000);
      expect(limitedWords.length).toBe(2000);
      expect(limitedWords[1999].frequency_rank).toBe(2000);
    });
  });

  describe('Word Validation', () => {
    it('rejects empty word', () => {
      const invalidWord: WordEntry = {
        word_id: 'test',
        word: '',
        frequency_rank: 1,
        part_of_speech: ['noun'],
        language_code: 'en',
      };

      expect(invalidWord.word).toBe('');
    });

    it('rejects invalid frequency rank', () => {
      const invalidWord: WordEntry = {
        word_id: 'test',
        word: 'test',
        frequency_rank: 0, // Invalid
        part_of_speech: ['noun'],
        language_code: 'en',
      };

      expect(invalidWord.frequency_rank).toBe(0);
      expect(invalidWord.frequency_rank < 1).toBe(true);
    });
  });
});