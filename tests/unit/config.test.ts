/**
 * Unit tests for pipeline configuration
 */

import { describe, it, expect } from 'vitest';
import {
  LANGUAGE_CONFIGS,
  PIPELINE_CONFIG,
  VALIDATION_RULES,
  getLanguageConfig,
  getSupportedLanguages,
} from '../../pipeline/src/config/settings.js';
import type { LanguageCode } from '../../pipeline/src/types/index.js';

describe('Language Configuration', () => {
  it('supports all target languages', () => {
    const languages = getSupportedLanguages();
    expect(languages).toContain('tr');
    expect(languages).toContain('en');
    expect(languages).toContain('de');
    expect(languages).toContain('it');
  });

  it('gets Turkish config', () => {
    const config = getLanguageConfig('tr');
    expect(config.name).toBe('Turkish');
    expect(config.tatoebaLangCode).toBe('tur');
    expect(config.ttsEngine).toBe('coqui');
  });

  it('gets English config', () => {
    const config = getLanguageConfig('en');
    expect(config.name).toBe('English');
    expect(config.tatoebaLangCode).toBe('eng');
  });

  it('throws on invalid language code', () => {
    expect(() => getLanguageConfig('fr' as LanguageCode)).toThrow(
      'Unsupported language code'
    );
  });
});

describe('Pipeline Configuration', () => {
  it('has correct word count target', () => {
    expect(PIPELINE_CONFIG.totalWords).toBe(2000);
  });

  it('has correct sentence length constraints', () => {
    expect(PIPELINE_CONFIG.minSentenceLength).toBe(8);
    expect(PIPELINE_CONFIG.maxSentenceLength).toBe(15);
  });

  it('has correct distractor count', () => {
    expect(PIPELINE_CONFIG.distractorCount).toBe(4);
  });

  it('has correct TTS config', () => {
    expect(PIPELINE_CONFIG.audioSampleRate).toBe(22050);
    expect(PIPELINE_CONFIG.concurrentTTS).toBe(4);
  });
});

describe('Validation Rules', () => {
  it('requires minimum 3 sentences', () => {
    expect(VALIDATION_RULES.minSentences).toBe(3);
  });

  it('has all required fields', () => {
    expect(VALIDATION_RULES.requiredFields).toContain('word');
    expect(VALIDATION_RULES.requiredFields).toContain('definitions');
    expect(VALIDATION_RULES.requiredFields).toContain('pronunciation_ipa');
    expect(VALIDATION_RULES.requiredFields).toContain('sentences');
  });
});