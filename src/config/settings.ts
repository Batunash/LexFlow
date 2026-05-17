/**
 * LexFlow Pipeline Configuration
 */

import type { LanguageCode, LanguageConfig } from '../types/index.js';

export const LANGUAGE_CONFIGS: Record<LanguageCode, LanguageConfig> = {
  tr: {
    code: 'tr',
    name: 'Turkish',
    fullName: 'Turkish (Turkce)',
    frequencyList: 'SUBTLEX-TR',
    tatoebaLangCode: 'tur',
    ttsEngine: 'coqui',
    ttsModel: 'tr/common-voice/glow-tts',
    nativeLanguageCode: 'tr',
  },
  en: {
    code: 'en',
    name: 'English',
    fullName: 'English',
    frequencyList: 'SUBTLEX-US',
    tatoebaLangCode: 'eng',
    ttsEngine: 'coqui',
    ttsModel: 'en/ljspeech/tacotron2-DDC',
    nativeLanguageCode: 'en',
  },
  de: {
    code: 'de',
    name: 'German',
    fullName: 'German (Deutsch)',
    frequencyList: 'SUBTLEX-DE',
    tatoebaLangCode: 'deu',
    ttsEngine: 'coqui',
    ttsModel: 'de/thorsten/tacotron2-DDC',
    nativeLanguageCode: 'de',
  },
  it: {
    code: 'it',
    name: 'Italian',
    fullName: 'Italian (Italiano)',
    frequencyList: 'SUBTLEX-IT',
    tatoebaLangCode: 'ita',
    ttsEngine: 'coqui',
    ttsModel: 'it/css10/vits',
    nativeLanguageCode: 'it',
  },
};

export const PIPELINE_CONFIG = {
  totalWords: 2000,
  minSentenceLength: 8,
  maxSentenceLength: 15,
  targetSentencesPerWord: 3,
  maxSentencesPerWord: 5,
  frequencyCeiling: 5000,
  minNativeSpeakerPreference: 0.7,
  distractorCount: 4,
  maxMnemonicLength: 140,
  audioSampleRate: 22050,
  concurrentTTS: 4,
} as const;

export const VALIDATION_RULES = {
  minSentences: 3,
  requiredFields: ['word', 'definitions', 'pronunciation_ipa', 'sentences'],
  optionalFields: ['etymology', 'related_words', 'mnemonic_hint', 'slang_definition'],
} as const;

export const FSRS_DEFAULTS = {
  difficultyRange: [0, 10] as [number, number],
  stabilityRange: [0.1, 365] as [number, number],
  defaultDifficulty: 5.0,
  defaultStability: 1.0,
} as const;

export const API_RATE_LIMITS = {
  wiktionary: parseInt(process.env.WIKTIONARY_RATE_LIMIT_MS || '1000'),
  urbanDictionary: parseInt(process.env.URBAN_DICTIONARY_RATE_LIMIT_MS || '1000'),
} as const;

export const PATHS = {
  rawDataDir: './data/raw',
  sqliteDir: './data/sqlite',
  vectorsDir: './data/vectors',
  outputDir: './data/output',
  audioDir: './audio/generated',
} as const;

export function getLanguageConfig(code: LanguageCode): LanguageConfig {
  const config = LANGUAGE_CONFIGS[code];
  if (!config) {
    throw new Error(`Unsupported language code: ${code}`);
  }
  return config;
}

export function getSupportedLanguages(): LanguageCode[] {
  return Object.keys(LANGUAGE_CONFIGS) as LanguageCode[];
}