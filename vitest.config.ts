import { getViteConfig } from 'astro/config'
import { configDefaults } from 'vitest/config'

export default getViteConfig({
  test: {
    // e2e/ holds the Playwright tests, which run with npm run test:e2e
    exclude: [...configDefaults.exclude, 'e2e/**'],
    typecheck: { enabled: true, ignoreSourceErrors: true },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,astro}'],
      exclude: ['src/**/*.test.ts', 'src/**/*.test-d.ts', 'src/types.ts'],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
  },
})
