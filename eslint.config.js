import js from '@eslint/js'
import astro from 'eslint-plugin-astro'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      'dist/',
      'dist-e2e/',
      'playwright-report/',
      'test-results/',
      '.astro/',
      'coverage/',
      'node_modules/',
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  astro.configs.recommended,
  {
    files: ['*.mjs', 'e2e/*.mjs', '*.config.ts'],
    languageOptions: { globals: { process: 'readonly', URL: 'readonly' } },
  },
)
