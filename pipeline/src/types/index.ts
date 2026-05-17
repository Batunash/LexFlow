/**
 * LexFlow Pipeline - Core TypeScript Interfaces and Types
 */

// ============================================
// Language & Configuration Types
// ============================================

export type LanguageCode = 'tr' | 'en' | 'de' | 'it';

export interface LanguageConfig {
  code: LanguageCode;
  name: string;
  fullName: string;
  frequencyList: string;
  tatoebaLangCode: string;
  ttsEngine: 'coqui' | 'espeak';
  ttsModel: string;
  nativeLanguageCode: string;
}

// ============================================
// Word Data Structures (Progressive enrichment)
// ============================================

export interface WordEntry {
  word_id: string;
  word: string;
  frequency_rank: number;
  part_of_speech: string[];
  language_code: LanguageCode;
}

export interface Definition {
  language: string;
  text: string;
  part_of_speech?: string;
}

export interface Sentence {
  text: string;
  language: string;
  is_native_speaker: boolean;
  source_url: string;
  word_count: number;
  contains_target_word: boolean;
  register: SentenceRegister;
}

export type SentenceRegister = 'formal' | 'neutral' | 'casual' | 'slang' | 'vulgar';

// Base word with definitions
export interface WordWithDefinitions extends WordEntry {
  definitions: Definition[];
  pronunciation_ipa: string;
  pronunciation_audio_url?: string;
  etymology?: string;
  related_words?: string[];
}

// Word with sentences
export interface WordWithSentences extends WordWithDefinitions {
  sentences: Sentence[];
}

// Word with slang info
export interface WordWithSlang extends WordWithSentences {
  slang_definition?: {
    definition: string;
    example: string;
    author: string;
    approved_date: string;
  };
  register: SentenceRegister;
}

// Word with distractors
export interface WordWithDistractors extends WordWithSlang {
  distractors: string[];
}

// Word with mnemonic
export interface WordWithMnemonic extends WordWithDistractors {
  mnemonic_hint?: string;
}

// Word with audio URLs
export interface WordWithAudio extends WordWithMnemonic {
  audio_url: string;
  sentence_audio_urls: string[];
}

// Word after gap fill
export interface WordWithGapFill extends WordWithAudio {
  gap_fill_applied: boolean;
  gap_fill_tier: 1 | 2 | 3 | null;
}

// Validation issues
export interface ValidationIssue {
  rule: string;
  severity: 'error' | 'warning';
  message: string;
  field: string;
}

// Word after validation
export interface WordWithValidation extends WordWithGapFill {
  validation_status: 'passed' | 'failed';
  validation_errors: ValidationIssue[];
}

// Final enriched word entry
export interface FinalWordEntry extends WordWithValidation {
  difficulty_default: number;
  tags: string[];
  example_dialogue?: string;
  content_version: number;
}

// ============================================
// Pipeline Types
// ============================================

export type PipelineStage =
  | 'corpus'
  | 'definitions'
  | 'sentences'
  | 'classify'
  | 'slang'
  | 'distractors'
  | 'mnemonics'
  | 'audio'
  | 'gap_fill'
  | 'validate'
  | 'upload';

export interface PipelineConfig {
  language: LanguageCode;
  outputDir: string;
  cacheDir: string;
  dryRun: boolean;
  skipAudio: boolean;
  minSentences: number;
  maxSentences: number;
}

export interface PipelineResult {
  stage: PipelineStage;
  success: boolean;
  duration_ms: number;
  words_processed: number;
  words_failed: number;
  errors: string[];
  warnings: string[];
}

export interface GapFillReport {
  total_words: number;
  words_with_enough_sentences: number;
  words_needing_gap_fill: number;
  tier1_filled: number;
  tier2_filled: number;
  tier3_filled: number;
  still_missing: string[];
  api_cost_estimate: number;
}

export interface UploadManifest {
  language_code: LanguageCode;
  content_version: number;
  total_words: number;
  total_audio_files: number;
  json_url: string;
  audio_base_url: string;
  generated_at: string;
  checksums: {
    json_md5: string;
    audio_files: Record<string, string>;
  };
  statistics: {
    avg_sentences_per_word: number;
    register_distribution: Record<SentenceRegister, number>;
    gap_fill_rate: number;
    validation_pass_rate: number;
  };
}