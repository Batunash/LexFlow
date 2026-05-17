import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['**/tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['pipeline/src/**/*.ts'],
      exclude: ['pipeline/src/**/*.d.ts', 'pipeline/src/cli.ts'],
    },
  },
});