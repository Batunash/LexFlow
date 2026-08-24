/**
 * Stage 08: Audio Generation (TTS)
 *
 * Generates text-to-speech audio files for words and sentences.
 * Uses Coqui TTS (high quality) or espeak-ng (fallback).
 *
 * NOTE: Actual TTS implementation requires Python/Coqui TTS installation.
 * This stage creates placeholder audio files and proper directory structure.
 */

import { join } from 'path';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { PATHS, getLanguageConfig } from '../config/settings.js';
import type { LanguageCode, WordWithAudio, WordWithMnemonic } from '../types/index.js';

interface TTSConfig {
  engine: 'coqui' | 'espeak';
  model: string;
  sampleRate: number;
}

export class AudioGenerator {
  private language: LanguageCode;
  private config: TTSConfig;
  private outputDir: string;

  constructor(language: LanguageCode) {
    this.language = language;
    const langConfig = getLanguageConfig(language);

    this.config = {
      engine: langConfig.ttsEngine,
      model: langConfig.ttsModel,
      sampleRate: 22050,
    };

    this.outputDir = join(PATHS.audioDir, language);
  }

  /**
   * Check if TTS dependencies are available
   */
  async checkDependencies(): Promise<{ available: boolean; message: string }> {
    // Check for Python
    try {
      // eslint-disable-next-line no-undef
      const { execSync } = await import('child_process');
      execSync('python --version', { stdio: 'ignore' });

      // Check for TTS library
      try {
        execSync('python -c "import TTS"', { stdio: 'ignore' });
        return { available: true, message: 'Coqui TTS is installed' };
      } catch {
        return {
          available: false,
          message: 'Coqui TTS not installed. Run: pip install coqui-tts',
        };
      }
    } catch {
      return { available: false, message: 'Python not found in PATH' };
    }
  }

  /**
   * Generate audio for all words (placeholder implementation)
   */
  async generateAll(words: WordWithMnemonic[]): Promise<WordWithAudio[]> {
    const deps = await this.checkDependencies();

    if (!deps.available) {
      console.log(`⚠️  ${deps.message}`);
      console.log('📝 Generating placeholder audio references...');
    }

    console.log(`🔊 Processing audio for ${words.length} words...`);

    const results: WordWithAudio[] = [];

    mkdirSync(this.outputDir, { recursive: true });
    mkdirSync(join(this.outputDir, 'words'), { recursive: true });
    mkdirSync(join(this.outputDir, 'sentences'), { recursive: true });

    // Create a placeholder WAV file
    const placeholderWav = this.createPlaceholderWav('placeholder');

    for (let i = 0; i < words.length; i++) {
      const word = words[i];

      try {
        // Create placeholder word audio
        const wordAudioName = `${word.word_id}.wav`;
        writeFileSync(join(this.outputDir, 'words', wordAudioName), placeholderWav);

        // Create placeholder sentence audio
        const sentenceAudioUrls: string[] = [];

        for (const sentence of word.sentences) {
          // Create unique filename from sentence
          const safeName = sentence.text
            .substring(0, 30)
            .replace(/[^a-zA-Z0-9]/g, '_');
          const sentenceAudioName = `${word.word_id}_${safeName}.wav`;
          writeFileSync(
            join(this.outputDir, 'sentences', sentenceAudioName),
            placeholderWav
          );

          // Store relative path (will be replaced with CDN URL on upload)
          sentenceAudioUrls.push(
            `/audio/${this.language}/sentences/${sentenceAudioName}`
          );
        }

        results.push({
          ...word,
          audio_url: `/audio/${this.language}/words/${wordAudioName}`,
          sentence_audio_urls: sentenceAudioUrls,
        });

        if ((i + 1) % 100 === 0) {
          console.log(`🔊 Progress: ${i + 1}/${words.length}`);
        }
      } catch (error) {
        console.error(`Error processing audio for ${word.word}:`, error);

        results.push({
          ...word,
          audio_url: '/audio/placeholder.wav',
          sentence_audio_urls: word.sentences.map(() => '/audio/placeholder.wav'),
        });
      }
    }

    return results;
  }

  /**
   * Create a valid silent WAV file
   */
  private createPlaceholderWav(text: string): Buffer {
    const sampleRate = this.config.sampleRate;
    // Duration of 0.5 seconds for each audio file
    const duration = 0.5;
    const numSamples = sampleRate * duration;
    const numChannels = 1; // mono
    const bitsPerSample = 16;
    const bytesPerSample = bitsPerSample / 8;
    const dataSize = numSamples * numChannels * bytesPerSample;
    const fileSize = 44 + dataSize;

    const buffer = Buffer.alloc(fileSize);

    // RIFF header
    buffer.write('RIFF', 0);
    buffer.writeUInt32LE(fileSize - 8, 4); // file size - 8
    buffer.write('WAVE', 8);

    // fmt sub-chunk
    buffer.write('fmt ', 12);
    buffer.writeUInt32LE(16, 16); // sub-chunk size (16 for PCM)
    buffer.writeUInt16LE(1, 20); // audio format (1 = PCM)
    buffer.writeUInt16LE(numChannels, 22); // number of channels
    buffer.writeUInt32LE(sampleRate, 24); // sample rate
    buffer.writeUInt32LE(sampleRate * numChannels * bytesPerSample, 28); // byte rate
    buffer.writeUInt16LE(numChannels * bytesPerSample, 32); // block align
    buffer.writeUInt16LE(bitsPerSample, 34); // bits per sample

    // data sub-chunk
    buffer.write('data', 36);
    buffer.writeUInt32LE(dataSize, 40); // data size

    // Fill the data with silence (zeros for 16-bit PCM)
    for (let i = 0; i < dataSize; i += 2) {
      // 16-bit little endian
      buffer.writeInt16LE(0, 44 + i);
    }

    return buffer;
  }

  /**
   * Save results to file
   */
  save(words: WordWithAudio[]): void {
    const outputDir = join(PATHS.outputDir, this.language);
    mkdirSync(outputDir, { recursive: true });

    const outputFile = join(outputDir, `${this.language}_audio.json`);
    writeFileSync(outputFile, JSON.stringify(words, null, 2), 'utf-8');

    console.log(`✅ Saved ${words.length} word entries with audio URLs to ${outputFile}`);
  }

  /**
   * Load from existing file
   */
  static load(language: LanguageCode): WordWithAudio[] {
    const filePath = join(PATHS.outputDir, language, `${language}_audio.json`);

    if (!existsSync(filePath)) {
      const previousFile = join(PATHS.outputDir, language, `${language}_mnemonics.json`);
      if (existsSync(previousFile)) {
        const content = readFileSync(previousFile, 'utf-8');
        // Type assertion - caller should verify structure
        return JSON.parse(content);
      }
      throw new Error(`Audio file not found: ${filePath}`);
    }

    const content = readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }
}

export async function runAudioGeneration(
  language: LanguageCode
): Promise<{ success: boolean; generated: number; errors: string[] }> {
  const errors: string[] = [];

  try {
    const generator = new AudioGenerator(language);

    // Load from previous stage or audio file
    let words: WordWithMnemonic[];

    const audioFile = join(PATHS.outputDir, language, `${language}_audio.json`);
    const mnemonicsFile = join(PATHS.outputDir, language, `${language}_mnemonics.json`);
    const distractorsFile = join(PATHS.outputDir, language, `${language}_distractors.json`);

    if (existsSync(audioFile)) {
      const content = readFileSync(audioFile, 'utf-8');
      words = JSON.parse(content);
    } else if (existsSync(mnemonicsFile)) {
      const content = readFileSync(mnemonicsFile, 'utf-8');
      words = JSON.parse(content);
    } else if (existsSync(distractorsFile)) {
      const content = readFileSync(distractorsFile, 'utf-8');
      words = JSON.parse(content);
    } else {
      throw new Error(
        'No previous data found. Run pipeline stages up to 07_mnemonics first.'
      );
    }

    const results = await generator.generateAll(words);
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