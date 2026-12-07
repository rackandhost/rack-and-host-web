import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Flat config for Astro, TypeScript, and React islands.
// Sources: https://ota-meshi.github.io/eslint-plugin-astro/user-guide/
//          https://typescript-eslint.io/getting-started/
export default [
  {
    ignores: ['dist/', '.astro/', 'node_modules/', 'design-reference/'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  ...astro.configs['jsx-a11y-recommended'],
  {
    files: ['**/*.{js,mjs,cjs,ts,tsx,astro}'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      // TypeScript already reports undefined identifiers.
      // Source: https://typescript-eslint.io/troubleshooting/faqs/general/#do-i-need-to-use-the-no-undef-lint-rule
      'no-undef': 'off',
    },
  },
  {
    files: ['**/*.astro'],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
      },
    },
  },
];
