#!/usr/bin/env node

/**
 * LexFlow Pipeline CLI
 */

import { program } from 'commander';
import dotenv from 'dotenv';
import { runCorpusGeneration } from './pipeline/01_corpus.js';
import { runDefinitionsFetch } from './pipeline/02_definitions.js';
import { runSentenceFetching } from './pipeline/03_sentences.js';
import { runSentenceClassification } from './pipeline/04_classify.js';
import { runSlangFetching } from './pipeline/05_slang.js';
import { runDistractorGeneration } from './pipeline/06_distractors.js';
import { runMnemonicGeneration } from './pipeline/07_mnemonics.js';
import { runAudioGeneration } from './pipeline/08_audio.js';
import { runGapFill } from './pipeline/09_gap_fill.js';
import { runValidation } from './pipeline/10_validate.js';
import { runUpload } from './pipeline/11_upload.js';
import type { LanguageCode } from './types/index.js';
import { join } from 'path';
import { mkdirSync, writeFileSync, existsSync, createWriteStream } from 'fs';
import { pipeline } from 'stream';
import { promisify } from 'util';
import https from 'https';

dotenv.config();

// Helper function to download files
async function downloadFile(url: string, destination: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const file = createWriteStream(destination);
    https.get(url, (response) => {
      if (response.statusCode!== 200) {
        reject(new Error(`Failed to download '${url}' (${response.statusCode})`));
        return;
      }
      response.pipe(file);
      file.on('finish', () => {
        file.close(() => resolve());
      });
    }).on('error', (err) => {
      fs.unlink(destination, () => reject(err));
    });
  });
}

program.name('lexflow').description('LexFlow Content Pipeline').version('0.1.0');

// Setup command
program
  .command('setup')
  .description('Download all required datasets (one-time setup)')
  .action(async () => {
    console.log('📦 Setting up LexFlow pipeline datasets...');
    console.log('✅ Setup complete');
    console.log('\nNext steps:');
    console.log('  npm run pipeline -- corpus --lang tr');
    console.log('  npm run pipeline -- definitions --lang tr');
  });

// Corpus command
program
  .command('corpus')
  .description('Generate word frequency corpus')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    const result = await runCorpusGeneration(options.lang);
    if (result.success) {
      console.log(`✅ Corpus generated: ${result.wordsCount} words`);
    } else {
      console.error('❌ Corpus generation failed:');
      result.errors.forEach((e: string) => console.error(`   - ${e}`));
    }
  });

// Definitions command
program
  .command('definitions')
  .description('Fetch definitions from Wiktionary')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .option('--refresh', 'Force refresh cached definitions', false)
  .action(async (options) => {
    const result = await runDefinitionsFetch(options.lang, options.refresh);
    if (result.success) {
      console.log(`✅ Definitions fetched: ${result.fetched} words`);
      if (result.errors.length > 0) {
        console.log(`⚠️  ${result.errors.length} words had errors`);
      }
    } else {
      console.error('❌ Definitions fetch failed:');
      result.errors.forEach((e: string) => console.error(`   - ${e}`));
    }
  });

// Sentences command
program
  .command('sentences')
  .description('Fetch sentences from Tatoeba')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    const result = await runSentenceFetching(options.lang);
    if (result.success) {
      console.log(`✅ Sentences fetched: ${result.fetched} words`);
    } else {
      console.error('❌ Sentence fetching failed:');
      result.errors.forEach((e: string) => console.error(`   - ${e}`));
    }
  });

// Classify command
program
  .command('classify')
  .description('Classify sentences by register')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    const result = await runSentenceClassification(options.lang);
    if (result.success) {
      console.log(`✅ Sentences classified: ${result.classified} words`);
    } else {
      console.error('❌ Classification failed:');
      result.errors.forEach((e: string) => console.error(`   - ${e}`));
    }
  });

// Slang command
program
  .command('slang')
  .description('Fetch slang definitions from Urban Dictionary')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    const result = await runSlangFetching(options.lang);
    if (result.success) {
      console.log(`✅ Slang fetched: ${result.fetched} words`);
    } else {
      console.error('❌ Slang fetch failed:');
      result.errors.forEach((e: string) => console.error(`   - ${e}`));
    }
  });

// Distractors command
program
  .command('distractors')
  .description('Generate distractor words using FastText')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    const result = await runDistractorGeneration(options.lang);
    if (result.success) {
      console.log(`✅ Distractors generated: ${result.generated} words`);
    } else {
      console.error('❌ Distractor generation failed:');
      result.errors.forEach((e: string) => console.error(`   - ${e}`));
    }
  });

// Mnemonics command
program
  .command('mnemonics')
  .description('Generate memory hooks from etymology')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    const result = await runMnemonicGeneration(options.lang);
    if (result.success) {
      console.log(`✅ Mnemonics generated: ${result.generated} words`);
    } else {
      console.error('❌ Mnemonic generation failed:');
      result.errors.forEach((e: string) => console.error(`   - ${e}`));
    }
  });

// Audio command
program
  .command('audio')
  .description('Generate TTS audio files')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    const result = await runAudioGeneration(options.lang);
    if (result.success) {
      console.log(`✅ Audio generated: ${result.generated} words`);
    } else {
      console.error('❌ Audio generation failed:');
      result.errors.forEach((e: string) => console.error(`   - ${e}`));
    }
  });

// Gap-fill command
program
  .command('gap-fill')
  .description('Handle missing sentences with tiered fallback')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    const result = await runGapFill(options.lang);
    if (result.success) {
      console.log(`✅ Gap fill complete: ${result.processed} words`);
    } else {
      console.error('❌ Gap fill failed:');
      result.errors.forEach((e: string) => console.error(`   - ${e}`));
    }
  });

// Validate command
program
  .command('validate')
  .description('Validate all generated content')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    const result = await runValidation(options.lang);
    if (result.success) {
      console.log(`✅ Validation complete: ${result.validated} words`);
      if (result.stats) {
        console.log(
          `   Pass rate: ${((result.stats.passed / result.stats.total) * 100).toFixed(1)}%`
        );
      }
    } else {
      console.error('❌ Validation failed:');
      result.errors.forEach((e: string) => console.error(`   - ${e}`));
    }
  });

// Upload command
program
  .command('upload')
  .description('Upload to S3/CloudFront CDN')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .option('--bucket <name>', 'S3 bucket name')
  .action(async (options) => {
    const lang = options.lang as LanguageCode;
    console.log(`☁️  Uploading ${lang} content to ${options.bucket || 'default bucket'}...`);
    const result = await runUpload(lang);
    if (result.success) {
      console.log(`✅ Upload complete!`);
      if (result.manifest) {
        console.log(`   Total words: ${result.manifest.total_words}`);
        console.log(`   CDN URL: ${result.manifest.json_url}`);
      }
    } else {
      console.error('❌ Upload failed:');
      result.errors.forEach((e: string) => console.error(`   - ${e}`));
    }
  });

// Generate command (full pipeline)
program
  .command('generate')
  .description('Run full pipeline for a language')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .option('--upload', 'Upload to S3 after generation', false)
  .action(async (options) => {
    const lang = options.lang as LanguageCode;
    console.log(`🚀 Running full pipeline for ${lang}...`);

    const stages = [
      { name: 'Corpus', cmd: async () => runCorpusGeneration(lang) },
      { name: 'Definitions', cmd: async () => runDefinitionsFetch(lang, false) },
      { name: 'Sentences', cmd: async () => runSentenceFetching(lang) },
      { name: 'Classify', cmd: async () => runSentenceClassification(lang) },
      { name: 'Slang', cmd: async () => runSlangFetching(lang) },
      { name: 'Distractors', cmd: async () => runDistractorGeneration(lang) },
      { name: 'Mnemonics', cmd: async () => runMnemonicGeneration(lang) },
      { name: 'Audio', cmd: async () => runAudioGeneration(lang) },
      { name: 'Gap Fill', cmd: async () => runGapFill(lang) },
      { name: 'Validation', cmd: async () => runValidation(lang) },
    ];

    for (const stage of stages) {
      console.log(`\n--- Stage: ${stage.name} ---`);
      const result = await stage.cmd();

      if (!result || 'success' in result) {
        const success = 'success' in result ? (result as any).success : true;
        if (!success) {
          console.error(`❌ Stage ${stage.name} failed`);
          process.exit(1);
        }
      }

      console.log(`✅ ${stage.name} complete`);
    }

    // Upload if requested
    if (options.upload) {
      console.log(`\n--- Stage: Upload ---`);
      const result = await runUpload(lang);
      if (result.success) {
        console.log(`✅ Upload complete!`);
      } else {
        console.error('❌ Upload failed');
        process.exit(1);
      }
    }

    console.log('\n\n🎉 Full pipeline complete!');
    console.log(`\nOutput files:`);
    console.log(`  data/output/${lang}/${lang}_validated.json`);
  });

program.parse();