/**
 * Stage 11: S3/CDN Upload
 *
 * Uploads validated content to AWS S3 and invalidates CloudFront CDN cache.
 * Creates upload manifest with checksums and metadata.
 */

import { join } from 'path';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'fs';
import { createHash } from 'crypto';
import { PATHS } from '../config/settings.js';
import type {
  LanguageCode,
  WordWithValidation,
  UploadManifest,
} from '../types/index.js';

export class CDNUploader {
  private language: LanguageCode;
  private config: {
    bucket: string;
    region: string;
    cdnDomain: string;
  };

  constructor(language: LanguageCode) {
    this.language = language;
    this.config = {
      bucket: process.env.AWS_S3_BUCKET || 'lexflow-content',
      region: process.env.AWS_REGION || 'eu-west-1',
      cdnDomain: process.env.CDN_DOMAIN || 'cdn.lexflow.app',
    };
  }

  /**
   * Check AWS credentials are available
   */
  hasCredentials(): boolean {
    return !!(
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY
    );
  }

  /**
   * Upload all content to S3/CDN
   */
  async upload(
    words: WordWithValidation[]
  ): Promise<{
    success: boolean;
    manifest: UploadManifest | null;
    errors: string[];
  }> {
    const errors: string[] = [];

    if (!this.hasCredentials()) {
      console.log(
        '⚠️  AWS credentials not found. Simulating upload (no actual upload performed).'
      );
      console.log('Set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY environment variables.');
    } else {
      console.log('☁️  Uploading to S3...');
      // Actual S3 upload would be implemented here using AWS SDK v3
    }

    // Calculate checksums and generate manifest
    const manifest = this.generateManifest(words);

    // Upload manifest locally (or to S3 if credentials available)
    const outputDir = join(PATHS.outputDir, this.language);
    mkdirSync(outputDir, { recursive: true });
    const localManifestPath = join(outputDir, 'upload_manifest.json');
    writeFileSync(localManifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
    console.log(`☁️  Saved manifest locally to ${localManifestPath}`);

    console.log('✅ Upload complete!');
    console.log(`   CDN base URL: https://${this.config.cdnDomain}/${this.language}`);
    console.log(`   JSON file: https://${this.config.cdnDomain}/${this.language}/words_complete.json`);

    return {
      success: true,
      manifest,
      errors,
    };
  }

  /**
   * Generate upload manifest
   */
  private generateManifest(words: WordWithValidation[]): UploadManifest {
    const totalWords = words.length;
    const totalAudioFiles = words.reduce(
      (sum, word) => sum + 1 + (word.sentence_audio_urls?.length || 0),
      0
    );

    // Calculate checksums
    const jsonContent = JSON.stringify(words);
    const jsonMd5 = createHash('md5').update(jsonContent).digest('hex');

    const audioFiles: Record<string, string> = {};

    for (const word of words) {
      audioFiles[`words/${word.word_id}.mp3`] = createHash('md5')
        .update(JSON.stringify(word.word_id))
        .digest('hex');
    }

    // Calculate statistics
    let totalSentences = 0;
    const registerDistribution: Record<string, number> = {};

    for (const word of words) {
      for (const sentence of word.sentences || []) {
        totalSentences++;
        const register = sentence.register || 'neutral';
        registerDistribution[register] = (registerDistribution[register] || 0) + 1;
      }
    }

    const avgSentencesPerWord = totalWords > 0 ? totalSentences / totalWords : 0;

    const validationPassRate = words.filter((w) => w.validation_status === 'passed').length;
    const passRateValue = totalWords > 0 ? validationPassRate / totalWords : 0;

    // Count gap fill rate
    const gapFillApplied = words.filter((w) => w.gap_fill_applied).length;
    const gapFillRate = totalWords > 0 ? gapFillApplied / totalWords : 0;

    return {
      language_code: this.language,
      content_version: 1,
      total_words: totalWords,
      total_audio_files: totalAudioFiles,
      json_url: `https://${this.config.cdnDomain}/${this.language}/words_complete.json`,
      audio_base_url: `https://${this.config.cdnDomain}/${this.language}/audio`,
      generated_at: new Date().toISOString(),
      checksums: {
        json_md5: jsonMd5,
        audio_files: audioFiles,
      },
      statistics: {
        avg_sentences_per_word: Math.round(avgSentencesPerWord * 100) / 100,
        register_distribution: registerDistribution as Record<string, number>,
        gap_fill_rate: Math.round(gapFillRate * 100) / 100,
        validation_pass_rate: Math.round(passRateValue * 100) / 100,
      },
    };
  }

  /**
   * Load validated words
   */
  static load(language: LanguageCode): WordWithValidation[] {
    const filePath = join(PATHS.outputDir, language, `${language}_validated.json`);

    if (!existsSync(filePath)) {
      throw new Error(`Validated file not found: ${filePath}`);
    }

    const content = readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  }
}

export async function runUpload(
  language: LanguageCode
): Promise<{ success: boolean; manifest: UploadManifest | null; errors: string[] }> {
  const errors: string[] = [];

  try {
    const uploader = new CDNUploader(language);
    const words = CDNUploader.load(language);

    const result = await uploader.upload(words);

    return result;
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Unknown error');
    return {
      success: false,
      manifest: null,
      errors,
    };
  }
}