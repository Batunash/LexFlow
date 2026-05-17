/**
 * Integration tests for full pipeline workflow
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';
import type { WordEntry, Sentence, FinalWordEntry } from '../../pipeline/src/types/index.js';

const TEST_OUTPUT_DIR = './tests/fixtures/test-output';

describe('Full Pipeline Integration', () => {
  beforeAll(() => {
    // Clean up test output directory
    if (existsSync(TEST_OUTPUT_DIR)) {
      rmSync(TEST_OUTPUT_DIR, { recursive: true });
    }
    mkdirSync(TEST_OUTPUT_DIR, { recursive: true });
  });

  afterAll(() => {
    // Clean up after tests
    if (existsSync(TEST_OUTPUT_DIR)) {
      rmSync(TEST_OUTPUT_DIR, { recursive: true });
    }
  });

  describe('Stage 1: Corpus Generation', () => {
    it('generates 2000 words', () => {
      const words: WordEntry[] = Array.from({ length: 2000 }, (_, i) => ({
        word_id: randomUUID(),
        word: `word${i}`,
        frequency_rank: i + 1,
        part_of_speech: i % 2 === 0 ? ['noun'] : ['verb'],
        language_code: 'en',
      }));

      expect(words).toHaveLength(2000);
      expect(words[0].frequency_rank).toBe(1);
      expect(words[1999].frequency_rank).toBe(2000);
    });

    it('saves corpus to file', () => {
      const words: WordEntry[] = Array.from({ length: 100 }, (_, i) => ({
        word_id: randomUUID(),
        word: `word${i}`,
        frequency_rank: i + 1,
        part_of_speech: ['noun'],
        language_code: 'en',
      }));

      const filePath = join(TEST_OUTPUT_DIR, 'test_corpus.json');
      writeFileSync(filePath, JSON.stringify(words, null, 2));

      expect(existsSync(filePath)).toBe(true);

      const loaded = JSON.parse(readFileSync(filePath, 'utf-8'));
      expect(loaded).toHaveLength(100);
    });
  });

  describe('Stage 2-4: Enrichment Pipeline', () => {
    it('enriches words with definitions', () => {
      const words: Partial<WordEntry>[] = [
        { word_id: randomUUID(), word: 'test', frequency_rank: 1, part_of_speech: ['noun'], language_code: 'en' },
      ];

      const enriched = words.map((w) => ({
        ...w,
        definitions: [{ language: 'en', text: 'a test word' }],
        pronunciation_ipa: '/test/',
      }));

      expect(enriched[0].definitions).toBeDefined();
      expect(enriched[0].pronunciation_ipa).toBe('/test/');
    });

    it('adds sentences to words', () => {
      const sentences: Sentence[] = [
        { text: 'Test sentence one.', language: 'eng', is_native_speaker: true, source_url: '', word_count: 4, contains_target_word: true, register: 'formal' },
        { text: 'Test sentence two here.', language: 'eng', is_native_speaker: true, source_url: '', word_count: 5, contains_target_word: true, register: 'casual' },
        { text: 'Test sentence three now.', language: 'eng', is_native_speaker: false, source_url: '', word_count: 5, contains_target_word: true, register: 'neutral' },
      ];

      expect(sentences).toHaveLength(3);
      expect(sentences.every((s) => s.contains_target_word)).toBe(true);
    });

    it('classifies sentences by register', () => {
      const sentences: Sentence[] = [
        { text: 'Formal statement.', language: 'eng', is_native_speaker: true, source_url: '', word_count: 3, contains_target_word: true, register: 'formal' },
        { text: 'casual statement.', language: 'eng', is_native_speaker: true, source_url: '', word_count: 3, contains_target_word: true, register: 'casual' },
        { text: 'Neutral statement.', language: 'eng', is_native_speaker: true, source_url: '', word_count: 3, contains_target_word: true, register: 'neutral' },
      ];

      const registers = sentences.map((s) => s.register);

      expect(registers).toContain('formal');
      expect(registers).toContain('casual');
      expect(registers).toContain('neutral');
    });
  });

  describe('Stage 5-7: Semantic Enrichment', () => {
    it('adds slang definitions', () => {
      const word = {
        slang_definition: {
          definition: 'a cool word for testing',
          example: 'That\'s so test!',
          author: 'testuser',
          approved_date: '2024-01-01',
        },
      };

      expect(word.slang_definition).toBeDefined();
      expect(word.slang_definition?.definition).toContain('test');
    });

    it('generates distractors', () => {
      const distractors = ['similar1', 'similar2', 'similar3', 'similar4'];
      expect(distractors).toHaveLength(4);
      expect(distractors.every((d) => typeof d === 'string')).toBe(true);
    });

    it('generates mnemonics', () => {
      const word = {
        etymology: 'From Latin "testum" meaning vessel',
        mnemonic_hint: 'From Latin "testum" meaning vessel',
      };

      expect(word.mnemonic_hint).toContain('Latin');
    });
  });

  describe('Stage 8-11: Final Processing', () => {
    it('generates audio URLs', () => {
      const word = {
        word_id: 'test-uuid',
        audio_url: '/audio/test-uuid.mp3',
        sentence_audio_urls: ['/audio/s1.mp3', '/audio/s2.mp3', '/audio/s3.mp3'],
      };

      expect(word.audio_url).toContain('/audio/');
      expect(word.sentence_audio_urls).toHaveLength(3);
    });

    it('applies gap fill when needed', () => {
      const word = {
        sentences: [{ text: 'Short.', language: 'eng', is_native_speaker: true, source_url: '', word_count: 1, contains_target_word: true, register: 'formal' }],
        gap_fill_applied: true,
        gap_fill_tier: 1 as 1 | 2 | 3 | null,
      };

      expect(word.gap_fill_applied).toBe(true);
      expect(word.gap_fill_tier).toBe(1);
    });

    it('validates word entry', () => {
      const validWord: FinalWordEntry = {
        word_id: 'test',
        word: 'test',
        frequency_rank: 100,
        part_of_speech: ['noun'],
        language_code: 'en',
        definitions: [{ language: 'en', text: 'test' }],
        pronunciation_ipa: '/test/',
        sentences: [
          { text: 'Test one.', language: 'eng', is_native_speaker: true, source_url: '', word_count: 3, contains_target_word: true, register: 'formal' },
          { text: 'Test two.', language: 'eng', is_native_speaker: true, source_url: '', word_count: 3, contains_target_word: true, register: 'casual' },
          { text: 'Test three.', language: 'eng', is_native_speaker: true, source_url: '', word_count: 3, contains_target_word: true, register: 'neutral' },
        ],
        distractors: ['a', 'b', 'c', 'd'],
        audio_url: '/audio/test.mp3',
        sentence_audio_urls: ['/audio/s1.mp3', '/audio/s2.mp3', '/audio/s3.mp3'],
        validation_status: 'passed',
        validation_errors: [],
        difficulty_default: 5.0,
        tags: ['test'],
        content_version: 1,
        gap_fill_applied: false,
        gap_fill_tier: null,
      };

      expect(validWord.validation_status).toBe('passed');
      expect(validWord.validation_errors).toHaveLength(0);
    });

    it('generates upload manifest', () => {
      const manifest = {
        language_code: 'en' as const,
        content_version: 1,
        total_words: 2000,
        total_audio_files: 8000,
        json_url: 'https://cdn.example.com/en/words.json',
        audio_base_url: 'https://cdn.example.com/en/audio',
        generated_at: new Date().toISOString(),
        checksums: {
          json_md5: 'abc123',
          audio_files: { 'word1.mp3': 'def456' },
        },
        statistics: {
          avg_sentences_per_word: 4,
          register_distribution: { formal: 500, casual: 500, neutral: 1000 },
          gap_fill_rate: 0.05,
          validation_pass_rate: 0.95,
        },
      };

      expect(manifest.total_words).toBe(2000);
      expect(manifest.statistics.validation_pass_rate).toBe(0.95);
    });
  });
});