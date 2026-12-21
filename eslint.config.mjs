import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import vitest from '@vitest/eslint-plugin';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['**/dist', 'coverage', 'docs'] },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Numbers print predictably; objects and nullish values are what this rule is for.
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        { allowNumber: true },
      ],
      '@typescript-eslint/switch-exhaustiveness-check': [
        'error',
        { requireDefaultForNonUnion: true },
      ],
      curly: ['error', 'multi-line'],
      'no-else-return': ['error', { allowElseIf: false }],
      'object-shorthand': 'error',
      'logical-assignment-operators': [
        'error',
        'always',
        { enforceForIfStatements: true },
      ],
      'symbol-description': 'error',
      'no-lonely-if': 'error',
      'no-useless-return': 'error',
      'prefer-template': 'error',
      'prefer-arrow-callback': 'error',
      'operator-assignment': 'error',
      'prefer-exponentiation-operator': 'error',
      'no-useless-concat': 'error',
      'no-useless-rename': 'error',
      'no-useless-computed-key': 'error',
      'no-unneeded-ternary': 'error',
      'default-case-last': 'error',
      'no-self-compare': 'error',
      'no-template-curly-in-string': 'error',
      'array-callback-return': 'error',
      'no-constructor-return': 'error',
      'no-unreachable-loop': 'error',
      'no-sequences': 'error',
      'no-labels': 'error',
      'no-void': 'error',
      radix: 'error',
      yoda: 'error',
      'no-useless-call': 'error',
      'no-object-constructor': 'error',
      'no-eval': 'error',
      'no-new-func': 'error',
      'no-implied-eval': 'error',
      'no-proto': 'error',
      'no-shadow': 'off',
      '@typescript-eslint/no-shadow': 'error',
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: 'default',
          format: ['camelCase'],
          leadingUnderscore: 'allow',
        },
        // JSX reads lowercase names as HTML tags, so components are PascalCase.
        { selector: 'function', format: ['camelCase', 'PascalCase'] },
        {
          selector: 'variable',
          modifiers: ['const'],
          format: ['camelCase', 'UPPER_CASE', 'PascalCase'],
        },
        { selector: 'typeLike', format: ['PascalCase'] },
        { selector: 'parameter', modifiers: ['destructured'], format: null },
        // Props, Intl options and imported names follow their own APIs.
        {
          selector: [
            'objectLiteralProperty',
            'objectLiteralMethod',
            'typeProperty',
            'import',
          ],
          format: null,
        },
      ],
      'func-style': ['error', 'declaration'],
      '@typescript-eslint/strict-boolean-expressions': [
        'error',
        {
          allowString: false,
          allowNumber: false,
          allowNullableObject: true,
          allowNullableString: false,
          allowNullableNumber: false,
        },
      ],
    },
  },
  {
    // The Rules of React, including the React Compiler's checks.
    files: ['src/**/*.{ts,tsx}', 'test/**/*.tsx', 'bench/**/*.ts'],
    extends: [reactHooks.configs.flat.recommended],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'max-lines-per-function': [
        'error',
        { max: 30, skipBlankLines: true, skipComments: true },
      ],
      complexity: ['error', 15],
      'max-depth': ['error', 3],
      'max-params': ['error', 5],
      'no-extend-native': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['node:*'], message: 'The library runs in browsers.' },
          ],
        },
      ],
    },
  },
  {
    files: ['scripts/**/*.mjs', 'test/**/*.mjs', '*.config.*'],
    languageOptions: { globals: globals.node },
  },
  {
    // CommonJS on purpose: it requires the CommonJS build.
    files: ['test/**/*.cjs'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    // The examples have no tsconfig of their own, so they get syntax-only
    // linting, and run both in Node and in the browser.
    files: ['examples/**/*.{js,jsx}'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: ['test/**'],
    extends: [vitest.configs.recommended],
    rules: {
      // A skipped test should fail CI, not just warn.
      'vitest/no-disabled-tests': 'error',
      'vitest/expect-expect': [
        'error',
        { assertFunctionNames: ['expect', 'expectTypeOf'] },
      ],
    },
  },
  prettier,
  {
    // Prettier keeps blank lines but never adds them, so lint enforces these.
    plugins: { '@stylistic': stylistic },
    rules: {
      '@stylistic/lines-between-class-members': [
        'error',
        'always',
        { exceptAfterSingleLine: true },
      ],
    },
  }
);
