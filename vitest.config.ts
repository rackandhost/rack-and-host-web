/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// Reuses the project's Astro/Vite configuration for unit and component tests.
// Source: https://docs.astro.build/en/guides/testing/
export default getViteConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.{test,spec}.{ts,tsx}'],
    passWithNoTests: true,
  },
});
