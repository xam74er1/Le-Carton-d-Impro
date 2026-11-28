// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

// French UI text is only allowed in src/i18n and in seed content (see docs/SPEC.md §14).
const FRENCH_LETTERS = '[àâäçéèêëîïôöùûüÿœæÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸŒÆ]';

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'android/*', 'ios/*', '.expo/*', 'node_modules/*'],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/i18n/**', 'src/domain/seed.ts', '**/__tests__/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: `JSXText[value=/${FRENCH_LETTERS}/]`,
          message: 'User-facing text must come from src/i18n/fr.ts.',
        },
        {
          selector: `Literal[value=/${FRENCH_LETTERS}/]`,
          message: 'French strings belong in src/i18n/fr.ts (code is English only).',
        },
        {
          selector: `TemplateElement[value.raw=/${FRENCH_LETTERS}/]`,
          message: 'French strings belong in src/i18n/fr.ts (code is English only).',
        },
      ],
    },
  },
]);
