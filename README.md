# LexFlow Content Pipeline

AI-powered vocabulary content generation pipeline for the LexFlow language learning app.

## Quick Start

```bash
# Install dependencies
npm install

# Run development version
npm run dev pipeline -- --help

# Build for production
npm run build

# Run a specific stage
npm run pipeline -- corpus --lang tr
```

## Prerequisites

- Node.js 22+
- Python 3.8+ (for Coqui TTS)
- 8GB+ RAM (for FastText vectors)
- AWS CLI configured (for uploads)

## Setup

### 1. Download Datasets

```bash
npm run pipeline -- setup
```

This will download:
- SUBTLEX frequency lists
- Tatoeba corpus
- FastText vectors

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your credentials
```

### 3. Run Pipeline

```bash
# Generate for Turkish
npm run pipeline -- generate --lang tr

# Run individual stages
npm run pipeline -- corpus --lang tr
npm run pipeline -- definitions --lang tr
npm run pipeline -- sentences --lang tr
# ... etc
```

## Pipeline Stages

1. **corpus** - Generate 2,000-word frequency list from SUBTLEX
2. **definitions** - Fetch definitions, IPA, etymology from Wiktionary
3. **sentences** - Look up example sentences from Tatoeba
4. **classify** - Classify sentences by register (formal/casual/slang)
5. **slang** - Fetch slang definitions from Urban Dictionary
6. **distractors** - Generate distractor words using FastText
7. **mnemonics** - Create memory hooks from etymology
8. **audio** - Generate TTS audio with Coqui/espeak
9. **gap_fill** - Handle missing sentences with tiered fallback
10. **validate** - Run validation rules
11. **upload** - Upload to S3/CloudFront CDN

## Project Structure

```
src/
├── pipeline/      # Pipeline stage scripts (01-11)
├── lib/          # Shared libraries (FSRS, TTS, FastText)
├── types/        # TypeScript interfaces
├── config/       # Configuration
└── cli.ts        # CLI entry point

data/
├── raw/          # Downloaded datasets
├── sqlite/       # SQLite databases
├── vectors/      # FastText vectors
└── output/       # Generated JSON

tests/
├── unit/         # Unit tests
├── integration/  # Integration tests
└── fixtures/     # Test fixtures
```

## Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

## License

MIT