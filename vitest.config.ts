import { getViteConfig } from 'astro/config';
import { configDefaults } from 'vitest/config';

// Reuses the project's Astro/Vite configuration for unit and component tests.
// Source: https://docs.astro.build/en/guides/testing/
export default getViteConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.{test,spec}.{ts,tsx}'],
    exclude: [...configDefaults.exclude, 'tests/routes.spec.ts'],
    passWithNoTests: true,
  },
});
