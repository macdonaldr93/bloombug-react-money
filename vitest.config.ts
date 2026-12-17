import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['test/setup.ts'],
    // Off by default so `npm test` stays fast; `npm run test:types` runs them.
    typecheck: { include: ['test/**/*.test-d.{ts,tsx}'] },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      thresholds: { lines: 95, branches: 90, functions: 95, statements: 95 },
    },
  },
});
