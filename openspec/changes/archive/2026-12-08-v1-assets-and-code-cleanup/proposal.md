# Proposal: High-Fidelity Media Delivery & Codebase Cleanup (`v1-assets-and-code-cleanup`)

## Why
After shipping V1 (`rack-and-host-web-v1`), a thorough pre-production QA, media, and architecture audit identified concrete gaps that should be resolved before promoting `develop` to `main`:
1. **Generational image degradation & LCP priority inversion:** `1600×1000` product screenshots already exported as compressed JPEGs (`99–173 KB`) are re-encoded by Astro into default lossy WebP (`43–77 KB`), blurring crisp UI typography and icons. Meanwhile, raster logos (`882×898` PNG, non-square) and `/products` gallery thumbnails (`480×300`) are emitted at `1x` without HiDPI (`2x`) variants or high quality settings, and `/products` marks its above-the-fold logo `loading="lazy"` while secondary thumbnails load `eager`.
2. **Duplicated, tightly coupled, and dead code:** Studio URLs, emails, date formatters, product highlights, screenshot tab metadata, inline brand SVGs, page hero markup/CSS, and browser-frame chrome are duplicated across multiple files; the article TOC relies on regex HTML `<h2>` scraping; `journal/index.astro` couples to internal `UnitHeader` CSS selectors; and unused CSS classes/schema fields/CLI flags remain in the codebase.
3. **Technical SEO & QA test coverage gaps:** `public/robots.txt`, `theme-color`, `og:image:*` dimensions/alt, `twitter:image:alt`, and `article:published_time` are missing while `404.html` emits a `canonical` link alongside `noindex`; `MandoShowcase.tsx` and `PressCopyButton.tsx` have zero unit tests; and Playwright E2E checks lack automated `axe-core` WCAG 2.2 AA auditing across `dark` and `light` themes as well as interactive flow, media-integrity, and `prefers-reduced-motion` assertions.

## What Changes
- Upgrade Astro `7.4.14` image delivery (`image.service.config` Sharp defaults including `smartSubsample: true`, lossless `3200×2000` PNG Mando screenshot masters captured from `getmando` `v3.0.0` compiled to responsive `1x` `1600×1000` and `2x` `3200×2000` WebP at `quality >= 95`, proportional `1x`/`2x` HiDPI logos and thumbnails at `quality >= 92`, and `fetchpriority="high"` / `loading` alignment), and publish the matching lossless `3200×2000` PNG downloads in `public/press/`.
- Centralize studio metadata (`src/data/site.ts`), date formatting (`src/lib/format.ts`), and collection queries (`src/lib/content.ts`).
- Move Mando showcase highlights and screenshot metadata into the typed `products` Content Collection (`src/content.config.ts`, `src/content/products/mando.md`) and prune unused `journal` fields (`externalUrl`).
- Extract shared UI components (`BrandLogo.astro`, `PageHero.astro`, `BrowserFrame.astro`) and simplify `Header`, `Footer`, `ThemeToggle`, `BaseLayout`, `UnitHeader`, `journal/[slug].astro` (native `render(post).headings` + optional typed frontmatter `toc`), `journal/index.astro`, `rss.xml.ts`, and `404.astro`.
- Add technical SEO metadata (`public/robots.txt`, `theme-color`, `og:image:width/height/alt`, `twitter:image:alt`, `article:published_time`, omitting `canonical` on `noindex` 404).
- Prune unused CSS aliases in `src/styles/global.css`, align hardcoded values with `src/styles/tokens.css`, clean redundant `--exclude` flags in `package.json`, add unit tests (`MandoShowcase`, `PressCopyButton`, `src/lib/*`), install `@axe-core/playwright` (`devDependencies`, MPL-2.0 compatible with GPL-3.0, explicitly approved by the user and excluded from `dist/`) for dark/light WCAG 2.2 AA E2E verification alongside interactive, SEO, and media-integrity checks, and refresh `AGENTS.md` OpenSpec references.

## Objective
Restore full visual sharpness across all Mando screenshots, logos, and thumbnails, eliminate duplicated/ad-hoc/dead code, complete pre-launch technical SEO, and achieve QA-grade automated test and WCAG 2.2 AA coverage — preserving 100% visual, copy, and security parity with the canonical V1 specifications in `openspec/specs/`.

## Scope
- **High-Fidelity Media Pipeline:** Sharp global config (`effort: 6`, `alphaQuality: 95`, `smartSubsample: true`), lossless `3200×2000` PNG masters delivering responsive `1x` (`1600×1000`) and `2x` (`3200×2000`) WebP (`quality >= 95`) in Home `MandoShowcase`, `/products`, and `/journal/mando-v3-0-0`, matching lossless `3200×2000` PNG downloads in `public/press/`, proportional `densities={[1, 2]}` (`quality >= 92`) for `mando-logo.png` and `/products` thumbnails, and proper LCP `fetchpriority="high"` / `loading` hints.
- **Single Source of Truth:** `src/data/site.ts`, `src/lib/format.ts`, `src/lib/content.ts`, and enriched `products` schema driving `MandoShowcase`, `/products`, `/press`, `/community`, `Header`, and `Footer`.
- **Shared UI Components & Native TOC:** `BrandLogo.astro`, `PageHero.astro`, `BrowserFrame.astro`; native `render(post).headings` with optional typed frontmatter `toc` override in `journal/[slug].astro` without regex HTML scraping; clean event listeners and `data-*` hooks.
- **Technical SEO & QA Verification:** `public/robots.txt`, head meta completeness, dead-code/CSS cleanup, unit tests (`tests/mando-showcase.test.tsx`, `tests/press-copy.test.tsx`, `tests/lib.test.ts`), Playwright + `@axe-core/playwright` WCAG 2.2 AA dark/light & media-integrity E2E suite, `GLM` security audit, and `hydrogen` + `Gemini` final review.

## Out of Scope (Deferred to V2)
- Internationalization (i18n / multi-locale routing).
- Backend APIs, forms, newsletter servers, or headless CMS integration.
- Adding new pages, new products beyond `UNIT-01` Mando, or visual redesigns altering the approved V1 layout and copy.
- Adding container/deployment configs (`Dockerfile`, `nginx.conf`, etc.) or altering the approved visual layouts and copy beyond the user-approved `3200×2000` `getmando` `v3.0.0` screenshot masters.

## Multi-Model Ownership
- **Orchestrator & Implementer (`Gemini` + `hydrogen`):** Architecture, Context7/official-docs verification, incremental implementation (`C01`–`C10`), checkpoint `CP1`, and final V1 closure `CP2`.
- **Security Auditor (`GLM`):** Full post-refactor security audit (`C11` — `pnpm audit`, XSS/MDX/DOM checks, `rel="noopener noreferrer"`, and `gitleaks` secret scanning).

## Boundaries
- **Always**
  - Run all Node, pnpm, OpenSpec, and gitleaks commands strictly via `mise run ...` / `mise exec -- ...`.
  - Follow the 2-step docs policy (verify package version, query Context7 with version, cross-check official Astro/Vitest/Playwright docs).
  - Keep every task scoped to `<= 5` files and maintain 100% visual, accessibility (WCAG 2.2 AA), and security parity with `openspec/specs/`.
  - Run `mise run security:secrets` (`gitleaks`) before every `git commit` and `git push`.
- **Ask First**
  - Adding any new production dependency not already in `package.json` (user explicitly approved `@axe-core/playwright` as a `devDependency` only).
  - Any `git commit`, `git merge`, `git push`, or PR.
  - Any visual, copy, or V2 scope change.
- **Never**
  - **NEVER run destructive commands** (`rm`, `rm -rf`, `git reset --hard`, `git clean`, etc.).
  - Never modify or delete `design-reference/` or the 3 `.zip` archives.
  - Never install dependencies globally or add deployment/container configs.
