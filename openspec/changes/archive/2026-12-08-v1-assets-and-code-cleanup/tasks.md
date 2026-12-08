# Tasks: High-Fidelity Media Delivery & Codebase Cleanup (`v1-assets-and-code-cleanup`)

> Single source of truth for execution (`openspec/specs/` + `openspec/changes/v1-assets-and-code-cleanup/` + `AGENTS.md`).
>
> **STRICT RULE**: Zero destructive commands (`rm`, `rm -rf`, `git reset --hard`, `git clean`, etc.). Run every tool through `mise run ...` or `mise exec -- ...`.

---

## Phase 1: Single Source of Truth, Shared Primitives & High-Fidelity Images

- [x] **C01: Centralize studio metadata, date formatting, and collection helpers**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `incremental-implementation`, `code-simplification`
  - **Depends on:** Approved OpenSpec (`v1-assets-and-code-cleanup`)
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (`getCollection`), cross-checked with `https://docs.astro.build/en/reference/modules/astro-content/`.
  - **Spec Refs:** `openspec/changes/v1-assets-and-code-cleanup/design.md`
  - **Files (3):** `src/data/site.ts`, `src/lib/format.ts`, `src/lib/content.ts`
  - **Acceptance:** `src/data/site.ts` exports canonical studio URLs, emails, theme colors, OG defaults, nav links, and footer links; `src/lib/format.ts` exports shared UTC date formatters; `src/lib/content.ts` exports `getOrderedProducts()` and `getPublishedJournalPosts()`.
  - **Verify:** `mise run check && mise run lint`
  - **Handoff:** `Gemini` → `C02`, `C03`

- [x] **C02: Move showcase highlights/screenshot metadata into `products` schema and update `journal` schema**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `source-driven-development`, `incremental-implementation`
  - **Depends on:** `C01`
  - **Docs (Context7 + Official):** Check `astro` version in `package.json`, query Context7 `/withastro/docs` (`astro/zod`, Content Collections), cross-checked against `https://docs.astro.build/en/guides/content-collections/`.
  - **Spec Refs:** `openspec/changes/v1-assets-and-code-cleanup/specs/journal-and-rss/spec.md`, `openspec/changes/v1-assets-and-code-cleanup/design.md`
  - **Files (5):** `src/content.config.ts`, `src/content/products/mando.md`, `src/components/MandoShowcase.tsx`, `src/pages/index.astro`, `tests/content.test.ts`
  - **Acceptance:** `products` schema includes typed hero screenshot tab metadata (`heroScreenshotId`, `heroScreenshotLabel`, `heroScreenshotDotColor`, `heroScreenshotDotBorder`, `heroScreenshotCaption`), structured `screenshots[]` tab metadata (`id`, `label`, `dotColor`, `dotBorder`, `caption`), and `highlights[]`; `journal` schema adds optional `toc[]` and removes unused `externalUrl`; `MandoShowcase.tsx` receives `highlights` from `index.astro` with zero hardcoded Mando copy; `tests/content.test.ts` validates the updated schemas.
  - **Verify:** `mise run check && mise run lint && mise run test`
  - **Handoff:** `Gemini` → `C04`

- [x] **C03: Extract shared `BrandLogo`, `PageHero`, and `BrowserFrame` components**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `frontend-ui-engineering`, `code-simplification`, `incremental-implementation`
  - **Depends on:** `C01`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (`Astro components`, slots, scoped styles), cross-checked with `https://docs.astro.build/en/basics/astro-components/`.
  - **Spec Refs:** `openspec/changes/v1-assets-and-code-cleanup/specs/design-system/spec.md`
  - **Files (3):** `src/components/BrandLogo.astro`, `src/components/PageHero.astro`, `src/components/BrowserFrame.astro`
  - **Acceptance:** `BrandLogo.astro` renders `horizontal-dark`, `horizontal-light`, and `stacked` variants with caller-supplied `maskId`; `PageHero.astro` renders the `.hero-grid` eyebrow/LED/`h1`/lead hero; `BrowserFrame.astro` wraps screenshot previews in a shared minimal browser bar.
  - **Verify:** `mise run check && mise run lint`
  - **Handoff:** `Gemini` → `C05`, `C06`

- [x] **C04: Upgrade image delivery pipeline for crisp screenshots, proportional HiDPI logos, and LCP hints**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `source-driven-development`, `frontend-ui-engineering`, `performance-optimization`
  - **Depends on:** `C02`
  - **Docs (Context7 + Official):** Check `astro` version in `package.json`, query Context7 `/withastro/docs` (`astro:assets`, `<Image />`, `getImage`, `densities`, `quality`), cross-checked against `https://docs.astro.build/en/guides/images/` and Sharp service defaults in `astro.config.mjs`.
  - **Spec Refs:** `openspec/changes/v1-assets-and-code-cleanup/specs/build-and-security/spec.md`, `openspec/changes/v1-assets-and-code-cleanup/design.md`
  - **Files (5):** `astro.config.mjs`, `src/components/MandoShowcase.tsx`, `src/pages/index.astro`, `src/pages/products.astro`, `src/layouts/ArticleLayout.astro`
  - **Acceptance:** `astro.config.mjs` sets `image.service.config` Sharp encoder defaults; lossless `3200×2000` PNG Mando screenshot masters compile to responsive `1x` (`1600×1000`) and `2x` (`3200×2000`) WebP (`quality: 95`, `smartSubsample: true`) with `srcset`; `MandoShowcase.tsx` renders crisp `1x`/`2x` `logoSrc` + `logoSrcSet` with proportional height and `fetchpriority="high"`; `/products` renders proportional `width={52}` `densities={[1, 2]}` `quality={95}` `loading="eager"` logo, `loading="eager" fetchpriority="high"` hero shot, and `loading="lazy"` `width={480} densities={[1, 2]} quality={92}` thumbnails; `ArticleLayout.astro` renders `loading="eager" fetchpriority="high"` responsive `1x`/`2x` (`1600×1000` / `3200×2000`) WebP hero image.
  - **Verify:** `mise run check && mise run lint && mise run build` (inspect `dist/index.html`, `dist/products/index.html`, `dist/journal/mando-v3-0-0/index.html`, `dist/_astro/`)
  - **Handoff:** Orchestrator (`hydrogen`) → `CP1`

- [x] **CP1: Checkpoint Media Quality, Data Model & Shared Primitives**
  - **Role / Model:** Orchestrator (`hydrogen` verification → `Gemini` approval)
  - **Skills:** `code-review-and-quality`
  - **Depends on:** `C01`, `C02`, `C03`, `C04`
  - **Acceptance:** Confirm built HTML serves crisp responsive `1x`/`2x` (`1600×1000` / `3200×2000`) WebP screenshot assets from lossless `3200×2000` PNG masters, proportional `2x` HiDPI logos/thumbnails emit cleanly with `srcset`, `content.config.ts` and shared modules pass strict checks, and `test` + `build` pass.
  - **Verify:** `mise run check && mise run lint && mise run test && mise run build`

---

## Phase 2: Component, Page & Technical SEO Refactoring

- [x] **C05: Refactor `Header`, `Footer`, `ThemeToggle`, `BaseLayout`, and `UnitHeader` + SEO meta**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `frontend-ui-engineering`, `code-simplification`, `accessibility-engineering`
  - **Depends on:** `CP1`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (`Client-side scripts`, SEO head metadata), cross-checked with `https://docs.astro.build/en/guides/client-side-scripts/`.
  - **Spec Refs:** `openspec/changes/v1-assets-and-code-cleanup/specs/design-system/spec.md`, `openspec/changes/v1-assets-and-code-cleanup/specs/build-and-security/spec.md`
  - **Files (5):** `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/ThemeToggle.astro`, `src/layouts/BaseLayout.astro`, `src/components/UnitHeader.astro`
  - **Acceptance:** `Header` and `Footer` consume `BrandLogo.astro` + `src/data/site.ts` (zero duplicate SVGs/URLs); `Header` attaches Escape/outside-click listeners outside `forEach`; `BaseLayout` uses `getOrderedProducts()` fallback, emits `<meta name="theme-color">`, `og:image:width`/`height`/`alt`, `twitter:image:alt`, optional `article:published_time`, and omits `<link rel="canonical">` when `noindex` is true; `UnitHeader` exposes `data-unit-meta`; repeated chassis/radius/motion values align with `tokens.css`.
  - **Verify:** `mise run check && mise run lint && mise run build`
  - **Handoff:** `Gemini` → `C06`, `C07`, `C08`

- [x] **C06: Refactor `index`, `products`, `studio`, `community`, and `press` pages**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `frontend-ui-engineering`, `code-simplification`, `incremental-implementation`
  - **Depends on:** `C05`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (`Astro components`, `astro:assets`), cross-checked with `https://docs.astro.build/en/basics/astro-pages/`.
  - **Spec Refs:** `openspec/changes/v1-assets-and-code-cleanup/specs/design-system/spec.md`, `openspec/changes/v1-assets-and-code-cleanup/specs/journal-and-rss/spec.md`
  - **Files (5):** `src/pages/index.astro`, `src/pages/products.astro`, `src/pages/studio.astro`, `src/pages/community.astro`, `src/pages/press.astro`
  - **Acceptance:** Subpages use `PageHero.astro`; `products.astro` uses `BrowserFrame.astro`; `press.astro` uses `BrandLogo.astro`, optimizes preview thumbnails with HiDPI `densities={[1, 2]}` while keeping `/press/*` download targets raw in `public/press/`, and derives Mando version/date/license/image facts dynamically from `products`; all 5 pages use `src/data/site.ts`, `src/lib/format.ts`, and `src/lib/content.ts` with identical rendered copy and visual parity.
  - **Verify:** `mise run check && mise run lint && mise run build`
  - **Handoff:** `Gemini` → `C09`

- [x] **C07: Replace regex TOC parser (`[slug].astro`), pass `publishedTime`, and simplify `journal/index.astro`**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `code-simplification`, `incremental-implementation`, `accessibility-engineering`
  - **Depends on:** `C05`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (`render()`, `headings`, `@astrojs/mdx`), cross-checked with `https://docs.astro.build/en/guides/markdown-content/#heading-ids`.
  - **Spec Refs:** `openspec/changes/v1-assets-and-code-cleanup/specs/journal-and-rss/spec.md`
  - **Files (4):** `src/pages/journal/[slug].astro`, `src/content/journal/mando-v3-0-0.mdx`, `src/layouts/ArticleLayout.astro`, `src/pages/journal/index.astro`
  - **Acceptance:** `journal/[slug].astro` removes the regex HTML `<h2>` parser (`decodeBasicEntities` / raw regex scan) and resolves TOC from `post.data.toc` with fallback to native `headings.filter(h => h.depth === 2)`; `mando-v3-0-0.mdx` declares `toc` entries preserving `#new`, `#upgrade`, and `#links`; `ArticleLayout.astro` passes `publishedTime={pubDate.toISOString()}` to `BaseLayout`; `journal/index.astro` uses `PageHero.astro`, `src/lib/*`, and `[data-unit-meta]`.
  - **Verify:** `mise run check && mise run lint && mise run test && mise run build`
  - **Handoff:** `Gemini` → `C09`

- [x] **C08: Simplify `rss.xml.ts` & `404.astro`, add `public/robots.txt`, and prune dead CSS/tokens**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `code-simplification`, `incremental-implementation`, `frontend-ui-engineering`
  - **Depends on:** `C05`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (`@astrojs/rss`, `public/` static files), cross-checked with `https://docs.astro.build/en/recipes/rss/`.
  - **Spec Refs:** `openspec/changes/v1-assets-and-code-cleanup/specs/build-and-security/spec.md`, `openspec/changes/v1-assets-and-code-cleanup/specs/design-system/spec.md`
  - **Files (5):** `src/pages/rss.xml.ts`, `src/pages/404.astro`, `public/robots.txt`, `src/styles/global.css`, `src/styles/tokens.css`
  - **Acceptance:** `rss.xml.ts` and `404.astro` consume `src/lib/content.ts` and `src/data/site.ts`; `public/robots.txt` declares `Allow: /` and `Sitemap: https://rackandhost.com/sitemap-index.xml`; orphaned aliases/classes removed from `global.css` (`.ch`, `.ed`, `.p3`, `.principle-row`, unused `.type-*`); canonical `TOK.dark`/`TOK.light` tokens preserved cleanly in `tokens.css`.
  - **Verify:** `mise run check && mise run lint && mise run build`
  - **Handoff:** `Gemini` → `C09`, `C10`

---

## Phase 3: QA-Grade Unit, Accessibility & E2E Test Suite

- [x] **C09: Add unit tests for `MandoShowcase`, `PressCopyButton`, and `src/lib/*`**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `test-driven-development`, `accessibility-engineering`
  - **Depends on:** `C06`, `C07`, `C08`
  - **Docs (Context7 + Official):** Check `vitest` (`5.1.2`) and `@testing-library/react` (`16.3.3`) in `package.json`, query Context7 `/vitest-dev/vitest`, cross-checked against `https://testing-library.com/docs/react-testing-library/intro/`.
  - **Spec Refs:** `openspec/changes/v1-assets-and-code-cleanup/specs/journal-and-rss/spec.md`, `openspec/specs/pages-and-navigation/spec.md`
  - **Files (3):** `tests/mando-showcase.test.tsx`, `tests/press-copy.test.tsx`, `tests/lib.test.ts`
  - **Acceptance:** `tests/mando-showcase.test.tsx` tests tab selection, keyboard navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`), screenshot caption/img switching, `logoSrcSet`, and clipboard `aria-live` copy/error feedback; `tests/press-copy.test.tsx` tests clipboard success/failure and `aria-live` status; `tests/lib.test.ts` tests `formatShortDate`/`formatLongDate`/`formatIsoDate` and content collection ordering/draft filtering.
  - **Verify:** `mise run check && mise run lint && mise exec -- pnpm run test:unit`
  - **Handoff:** `Gemini` → `C10`

- [x] **C10: Add `@axe-core/playwright` WCAG 2.2 AA dark/light audit, QA E2E checks, and update `AGENTS.md`**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `test-driven-development`, `accessibility-engineering`, `code-simplification`
  - **Depends on:** `C09`
  - **Docs (Context7 + Official):** Check `@playwright/test` (`1.65.2`) and latest `@axe-core/playwright` via `pnpm view`, query Context7 `/withastro/docs` (`Testing`), cross-checked against `https://playwright.dev/docs/accessibility-testing`.
  - **Spec Refs:** `openspec/changes/v1-assets-and-code-cleanup/specs/build-and-security/spec.md`, `openspec/changes/v1-assets-and-code-cleanup/specs/design-system/spec.md`
  - **Files (4):** `package.json`, `pnpm-lock.yaml`, `tests/routes.spec.ts`, `AGENTS.md`
  - **Acceptance:** `@axe-core/playwright` installed strictly in `devDependencies` (MPL-2.0) and redundant `--exclude tests/routes.spec.ts` removed from `package.json` scripts; `tests/routes.spec.ts` verifies zero `wcag2a..wcag22aa` axe violations on all 8 routes in **both `dark` and `light` themes**, default `dark` on empty `localStorage` even when OS prefers `light`, `MandoShowcase` tab switching, `/journal` category filtering & empty state, `/press` copy & `/press/*` download `HTTP 200`, `/sitemap-index.xml` & `/robots.txt` `HTTP 200`, mobile `<details>` menu Escape/outside-click at `390px`, media integrity (`img.complete && naturalWidth > 0`, `naturalWidth === 1600` on main screenshots, `srcset` on HiDPI assets), `prefers-reduced-motion: reduce`, zero duplicate DOM IDs, zero heading-level skips, and `#new`/`#upgrade`/`#links` anchors; `AGENTS.md` OpenSpec paths and `Last reviewed` updated.
  - **Verify:** `mise run check && mise run lint && mise run test && mise run build`
  - **Handoff:** `GLM` → `C11`

---

## Phase 4: GLM Security Audit & Final Closure

- [x] **C11: Full Security Audit (`GLM`)**
  - **Role / Model:** Security Auditor (`GLM`)
  - **Skills:** `security-and-hardening`
  - **Depends on:** `C10`
  - **Docs (Context7 + Official):** Cross-check `https://pnpm.io/cli/audit` and `https://docs.astro.build/en/guides/security/`.
  - **Spec Refs:** `openspec/specs/build-and-security/spec.md`
  - **Files to Audit:** `src/`, `public/`, `tests/`, `package.json`, `pnpm-lock.yaml`
  - **Acceptance:** `mise run security:audit` passes with zero High/Critical vulnerabilities (including `@axe-core/playwright` devDependency); zero `eval`/`new Function`/unsafe `set:html`; all external target links keep `rel="noopener noreferrer"`; `mise run security:secrets` passes with zero leaks.
  - **Verify:** `mise run security:audit && mise run security:secrets`
  - **Handoff:** `Gemini` / `hydrogen` → `CP2`

- [x] **CP2: Final OpenSpec Validation, Five-Axis Review & Closure**
  - **Role / Model:** Orchestrator (`hydrogen` + `Gemini`)
  - **Skills:** `code-review-and-quality`, `git-workflow-and-versioning`
  - **Depends on:** `C11`
  - **Spec Refs:** `openspec/changes/v1-assets-and-code-cleanup/`, `openspec/specs/`
  - **Files (1):** `openspec/changes/v1-assets-and-code-cleanup/tasks.md`
  - **Acceptance:** `mise run spec:validate` passes strictly; `mise run check && mise run lint && mise run test && mise run build` passes after final edit; five-axis review approves; `develop` working tree ready for user commit review.
  - **Verify:** `mise run spec:validate && mise run check && mise run lint && mise run test && mise run build && git status`
  - **Handoff:** User review & commit on `develop`
