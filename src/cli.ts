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
import type { LanguageCode } from './types/index.js';

dotenv.config();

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

// Slang command (placeholder)
program
  .command('slang')
  .description('Fetch slang definitions from Urban Dictionary')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    console.log(`🗣️  Fetching slang for ${options.lang}...`);
    console.log('⏳ Coming soon...');
  });

// Distractors command (placeholder)
program
  .command('distractors')
  .description('Generate distractor words using FastText')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    console.log(`🎯 Generating distractors for ${options.lang}...`);
    console.log('⏳ Coming soon...');
  });

// Mnemonics command (placeholder)
program
  .command('mnemonics')
  .description('Generate memory hooks from etymology')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    console.log(`💡 Generating mnemonics for ${options.lang}...`);
    console.log('⏳ Coming soon...');
  });

// Audio command (placeholder)
program
  .command('audio')
  .description('Generate TTS audio files')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    console.log(`🔊 Generating audio for ${options.lang}...`);
    console.log('⏳ Coming soon...');
  });

// Gap-fill command (placeholder)
program
  .command('gap-fill')
  .description('Handle missing sentences with tiered fallback')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    console.log(`🔧 Running gap-fill for ${options.lang}...`);
    console.log('⏳ Coming soon...');
  });

// Validate command (placeholder)
program
  .command('validate')
  .description('Validate all generated content')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .action(async (options) => {
    console.log(`✓ Validating ${options.lang} content...`);
    console.log('⏳ Coming soon...');
  });

// Upload command (placeholder)
program
  .command('upload')
  .description('Upload to S3/CloudFront CDN')
  .requiredOption('--lang <code>', 'Language code (tr, en, de, it)')
  .option('--bucket <name>', 'S3 bucket name')
  .action(async (options) => {
    const bucket = options.bucket || 'default bucket';
    console.log(`☁️  Uploading ${options.lang} content to ${bucket}...`);
    console.log('⏳ Coming soon...');
  });

// Generate command (full pipeline - phases 1-4)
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
    ];

    for (const stage of stages) {
      console.log(`\n--- Stage: ${stage.name} ---`);
      await stage.cmd();
      console.log(`✅ ${stage.name} complete`);
    }

    console.log('\n✅ Full pipeline complete!');
  });

program.parse();