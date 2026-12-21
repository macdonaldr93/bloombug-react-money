import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';

const entry = fileURLToPath(new URL('src/index', import.meta.url));

/** Whether an import names src/index.ts, with or without its extension. */
function isEntry(path: string) {
  return path.replace(/\.ts$/, '') === entry;
}

// `--mode dist` points imports of src/index.ts at the build, so the suite
// tests what gets published; `--mode dist-cjs` points them at the CommonJS
// build. The docs test imports the entry by file URL, hence both forms.
function useDist(extension: string) {
  const build = fileURLToPath(
    new URL(`dist/index${extension}`, import.meta.url)
  );
  return {
    name: 'use-dist',
    enforce: 'pre' as const,
    resolveId(source: string, importer?: string) {
      if (source.startsWith('file:')) {
        return isEntry(fileURLToPath(source)) ? build : null;
      }
      if (importer === undefined) return null;
      return isEntry(resolve(dirname(importer), source)) ? build : null;
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: mode.startsWith('dist')
    ? [useDist(mode === 'dist-cjs' ? '.cjs' : '.js')]
    : [],
  // Otherwise the package's own name resolves to dist/, which CI hasn't built
  // yet when the type tests run.
  resolve: {
    alias: { '@bloombug/react-money': `${entry}.ts` },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    // Imported as ESM, the CommonJS build gains a `default` key that
    // require() users never see; check-dist pins its exports instead.
    ...(mode === 'dist-cjs'
      ? { exclude: [...configDefaults.exclude, 'test/index.test.ts'] }
      : {}),
    // Off by default so `npm test` stays fast; `npm run test:types` runs them.
    typecheck: { include: ['test/**/*.test-d.{ts,tsx}'] },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // The suite covers every line; any gap is new, untested code.
      thresholds: { 100: true },
    },
  },
}));
