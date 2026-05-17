# LexFlow Content Pipeline

AI-powered vocabulary content generation pipeline for the LexFlow language learning mobile app.

## Overview

LexFlow teaches users the 2,000 most common words in any language through a fully automated AI pipeline. This content pipeline generates:

- Word frequency lists (SUBTLEX)
- Definitions and IPA (Wiktionary)
- Example sentences (Tatoeba corpus)
- Semantic distractors (FastText)
- Audio files (Coqui TTS / espeak-ng)
- Mnemonic memory hooks

All content is generated at build-time with zero runtime API costs.

## Project Structure

```
lexflow/
├── pipeline/
│   ├── src/
│   │   ├── pipeline/       # 11 pipeline stages (01-11)
│   │   ├── lib/            # Shared utilities
│   │   ├── types/          # TypeScript interfaces
│   │   └── config/         # Configuration
│   └── tests/
│       ├── unit/           # Unit tests
│       └── integration/    # Integration tests
├── data/                   # Generated output
├── audio/                  # Generated audio files
└── .github/workflows/      # CI/CD
```

## Quick Start

```bash
# Install dependencies
npm install

# Run a single stage
npm run pipeline -- corpus --lang tr
npm run pipeline -- definitions --lang tr

# Run full pipeline
npm run pipeline -- generate --lang tr

# Run tests
npm test
```

## Pipeline Stages

| Stage | Command | Description |
|-------|---------|-------------|
| 01 | `corpus` | Generate 2,000-word frequency list |
| 02 | `definitions` | Fetch from Wiktionary API |
| 03 | `sentences` | Fetch from Tatoeba corpus |
| 04 | `classify` | Classify sentences by register |
| 05 | `slang` | Fetch slang from Urban Dictionary |
| 06 | `distractors` | Generate semantic distractors |
| 07 | `mnemonics` | Generate memory hooks |
| 08 | `audio` | Generate TTS audio |
| 09 | `gap-fill` | Handle missing sentences |
| 10 | `validate` | Validate all content |
| 11 | `upload` | Upload to S3/CDN |

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

### Test Coverage

- **Unit Tests**: Types, config, corpus, distractors, validator, gap-fill
- **Integration Tests**: Full pipeline workflow
- **Total**: 76 tests across 7 test files

## CI/CD

Automated workflows on every push/PR:

- **Test**: Run tests on Node 20 & 22
- **Lint**: ESLint + Prettier
- **Build**: TypeScript compilation
- **Security**: npm audit + code scanning

## Environment Variables

```bash
AWS_ACCESS_KEY_ID=        # S3 upload
AWS_SECRET_ACCESS_KEY=    # S3 upload
AWS_REGION=eu-west-1      # AWS region
AWS_S3_BUCKET=lexflow-content

CLAUDE_API_KEY=           # Optional: AI gap fill
```

## Supported Languages

- Turkish (tr)
- English (en)
- German (de)
- Italian (it)

## Security

- No hardcoded credentials
- Rate limiting on external APIs
- TypeScript strict mode
- Regular npm audits
- See [SECURITY.md](SECURITY.md) for details

## License

MIT