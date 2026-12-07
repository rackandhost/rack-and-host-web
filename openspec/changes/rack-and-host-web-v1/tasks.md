# Tasks: Rack & Host Studio Website (`rack-and-host-web-v1`)

> Single source of truth for execution (`openspec/` + `AGENTS.md`).
>
> **STRICT RULE**: Zero destructive commands (`rm`, `rm -rf`, `git reset --hard`, `git clean`, etc.). Run every tool through `mise run ...` or `mise exec -- ...`.

---

## Phase 0: Bootstrap & Project Configuration

- [x] **T01: Initialize Astro + TypeScript + pnpm project via mise**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `source-driven-development`, `incremental-implementation`
  - **Depends on:** Approved OpenSpec (`rack-and-host-web-v1`)
  - **Docs (Context7 + Official):** Check latest stable Astro version (`mise exec -- pnpm view astro version`), query Context7 `/withastro/docs` with that version, and verify against `https://docs.astro.build/en/install-and-setup/` and `https://docs.astro.build/en/reference/configuration-reference/` if major/minor differs.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/design.md`
  - **Files (5):** `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `astro.config.mjs`, `src/env.d.ts`
  - **Acceptance:** `package.json` declares `astro`, `@astrojs/react`, `@astrojs/mdx`, `@astrojs/rss`, `@astrojs/sitemap`, `@astrojs/check`, `react`, `react-dom`, `@types/react`, `@types/react-dom`, `typescript`, plus scripts `dev`, `build`, `preview`, `check`, `lint`, `test`; `astro.config.mjs` sets `output: 'static'`, `site`, and integrations `react()`, `mdx()`, `sitemap()`; installed strictly via `mise exec -- pnpm install`.
  - **Verify:** `mise run check && mise exec -- pnpm list --depth=0`
  - **Handoff:** Orchestrator → `T02`

- [x] **T02: Configure Vitest, linter, and self-hosted font packages**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `source-driven-development`, `incremental-implementation`
  - **Depends on:** `T01`
  - **Docs (Context7 + Official):** Check versions via `pnpm view`, query Context7 (`/withastro/docs`, `/websites/mise_jdx_dev`), and verify against `https://docs.astro.build/en/guides/testing/` and `https://vitest.dev/config/` if Context7 lags behind the installed version.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/design.md`
  - **Files (4):** `package.json`, `pnpm-lock.yaml`, `vitest.config.ts`, `eslint.config.mjs` (or `biome.json`)
  - **Acceptance:** Installed `@fontsource-variable/manrope`, `@fontsource/inter`, `@fontsource/jetbrains-mono`; Vitest configured for Astro/React island testing; `mise run lint` and `mise run test` pass cleanly.
  - **Verify:** `mise run lint && mise run check && mise run test`
  - **Handoff:** Orchestrator → `T03`

---

## Phase 1: Design Tokens, Assets & Base Chrome

- [x] **T03: Copy brand assets and create favicons non-destructively**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `incremental-implementation`, `frontend-ui-engineering`
  - **Depends on:** `T01`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (`src/assets` vs `public/`), verified against `https://docs.astro.build/en/guides/images/` for the installed Astro version.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/design.md`, `design-reference/project/README.md`, `design-reference/project/assets/`, `design-reference/project/Guide01.dc.html`, `design-reference/project/OG5.dc.html`
  - **Files (<= 5 groups):** `src/assets/mando-logo.png`, `src/assets/mando-v3-dashboard-mocha.jpg`, `src/assets/mando-v3-dark.jpg`, `src/assets/mando-v3-light.jpg`, `src/assets/mando-v3-configurator.jpg`, `public/favicon.svg`, `public/og-default.png`
  - **Acceptance:** Assets copied (never moved or deleted from `design-reference/` or `.zip`); favicon SVG matches `Guide01.dc.html`; `public/og-default.png` (1200×630) matches `OG5.dc.html`.
  - **Verify:** `git status` (confirms `.zip` and `design-reference/` remain untouched and ignored)
  - **Handoff:** `Gemini` → `T04`

- [x] **T04: Implement CSS design tokens, typography, and global grid styles**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `frontend-ui-engineering`, `accessibility-engineering`, `incremental-implementation`
  - **Depends on:** `T02`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (CSS imports & styling), cross-checked with `https://docs.astro.build/en/guides/styling/` if needed.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/specs/design-system/spec.md`, `design-reference/project/Home4.dc.html`, `design-reference/project/Guide02.dc.html`, `design-reference/project/Guide03.dc.html`
  - **Files (2):** `src/styles/tokens.css`, `src/styles/global.css`
  - **Acceptance:** All `TOK.dark` and `TOK.light` tokens mapped to CSS custom properties under `[data-theme="dark"]` / `[data-theme="light"]`; `.wrap` (`max-width: 1280px; padding: 0 clamp(20px,4vw,48px)`), subtle `--grid`, `Manrope`/`Inter`/`JetBrains Mono`, `:focus-visible` (`2px solid #18FDC4`), `>= 44px` targets, and `@media (prefers-reduced-motion: reduce)`.
  - **Verify:** `mise run lint && mise run check`
  - **Handoff:** `Gemini` → `T05`

- [x] **T05: Build BaseLayout, FOUC-free ThemeToggle, Header, Footer, and UnitHeader**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `frontend-ui-engineering`, `accessibility-engineering`, `incremental-implementation`
  - **Depends on:** `T03`, `T04`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (`Layouts`, `is:inline`, `<head>` scripts), verified against `https://docs.astro.build/en/basics/layouts/` and `https://docs.astro.build/en/guides/client-side-scripts/`.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/specs/design-system/spec.md`, `openspec/changes/rack-and-host-web-v1/specs/pages-and-navigation/spec.md`, `design-reference/project/Home4.dc.html`, `design-reference/png/Home — dark.png`, `design-reference/png/Home — mobile.png`
  - **Files (5):** `src/layouts/BaseLayout.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/ThemeToggle.astro`, `src/components/UnitHeader.astro`
  - **Acceptance:** Deterministic inline `<head>` script applies `system | dark | light` from `localStorage` before first paint (default `dark`) without FOUC; accessible skip-link (`#main`), desktop & 390px mobile nav, 3-way theme toggle, and 4-column footer with `rel="noopener noreferrer"` on external target links.
  - **Verify:** `mise run check && mise run build`
  - **Handoff:** Orchestrator (`hydrogen`) → `CP1`

- [x] **CP1: Checkpoint Foundation & Design System**
  - **Role / Model:** Orchestrator (`hydrogen` synthesis → `Gemini` approval)
  - **Skills:** `code-review-and-quality`
  - **Depends on:** `T05`
  - **Acceptance:** Verify `tokens.css` parity against `Guide02.dc.html` / `Home4.dc.html`, confirm `BaseLayout.astro` uses no `eval` or global tools, and build passes cleanly.
  - **Verify:** `mise run check && mise run lint && mise run build`

---

## Phase 2: Content Collections, Interactive Rack, Home & Products

- [ ] **T06: Define Astro Content Collections (`products` and `journal`) and initial entries**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `source-driven-development`, `incremental-implementation`
  - **Depends on:** `CP1`
  - **Docs (Context7 + Official):** Check installed `astro` version in `package.json`, query Context7 `/withastro/docs` (`src/content.config.ts`, `glob()`, `astro/zod`), and verify against `https://docs.astro.build/en/guides/content-collections/`.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/design.md`, `openspec/changes/rack-and-host-web-v1/specs/rack-component/spec.md`, `openspec/changes/rack-and-host-web-v1/specs/journal-and-rss/spec.md`, `design-reference/project/Article5.dc.html`
  - **Files (3):** `src/content.config.ts`, `src/content/products/mando.md`, `src/content/journal/mando-v3-0-0.mdx`
  - **Acceptance:** `src/content.config.ts` uses `glob()` + `z` from `astro/zod`; `mando.md` defines `UNIT-01`, `Mando`, `v3.0.0`, `Stable`, `GPL-3.0`, `#CBA6F7`, `https://getmando.rackandhost.com`; `mando-v3-0-0.mdx` reproduces the full article from `Article5.dc.html` with `#new`, `#upgrade`, `#links` anchors.
  - **Verify:** `mise run check`
  - **Handoff:** `Gemini` → `T07`, `T08`

- [ ] **T07: Implement interactive Rack island (`Rack.tsx`)**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `frontend-ui-engineering`, `accessibility-engineering`, `incremental-implementation`
  - **Depends on:** `T06`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (React integration & islands hydration), cross-checked against `https://docs.astro.build/en/guides/integrations-guide/react/` for the installed `@astrojs/react` version.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/specs/rack-component/spec.md`, `design-reference/project/Rack4.dc.html`, `design-reference/project/Guide05.dc.html`, `design-reference/png/Rack (component).png`
  - **Files (2):** `src/components/Rack.tsx`, `src/styles/rack.css`
  - **Acceptance:** Renders 5 bays (`UNIT-01`..`UNIT-05`) from `products` props; hover & `:focus` update readout (`RACK-01  1/5 UNITS ONLINE` ↔ `UNIT-01  MANDO v3.0.0 · STABLE · GPL-3.0 · OPEN ↗` / `UNIT-02  EMPTY · SLOT AVAILABLE`); respects `prefers-reduced-motion` and dark/light contrast.
  - **Verify:** `mise run check && mise run lint`
  - **Handoff:** `Gemini` → `T08`

- [ ] **T08: Implement Home (`/`) and Products (`/products`) pages**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `frontend-ui-engineering`, `incremental-implementation`
  - **Depends on:** `T07`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (`getCollection`, `Image`), cross-checked against `https://docs.astro.build/en/guides/images/`.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/specs/pages-and-navigation/spec.md`, `design-reference/project/Home4.dc.html`, `design-reference/project/Products5.dc.html`, `design-reference/png/Home — dark.png`, `design-reference/png/Products — dark.png`
  - **Files (2):** `src/pages/index.astro`, `src/pages/products.astro`
  - **Acceptance:** Home includes hero with `<Rack client:load />`, principles (`Simple over sprawling`, `Open source by default`, `Yours to own`), `Recent updates` from `journal`, and `#follow`; Products renders `Mando` details from `products` and studio promises across dark, light, and 390px mobile.
  - **Verify:** `mise run check && mise run build`
  - **Handoff:** `Gemini` → `T09`–`T12`

---

## Phase 3: Journal, Studio, Community, Press, 404 & Feeds

- [ ] **T09: Implement Journal (`/journal`), Article (`/journal/[slug]`), and RSS (`/rss.xml`)**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `source-driven-development`, `frontend-ui-engineering`, `incremental-implementation`
  - **Depends on:** `T06`, `T08`
  - **Docs (Context7 + Official):** Check installed `@astrojs/rss` and `astro` versions in `package.json`, query Context7 `/withastro/docs` (`render()`, `getStaticPaths`, `@astrojs/rss`), and verify against `https://docs.astro.build/en/recipes/rss/`.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/specs/journal-and-rss/spec.md`, `design-reference/project/Journal5.dc.html`, `design-reference/project/Article5.dc.html`
  - **Files (4):** `src/layouts/ArticleLayout.astro`, `src/pages/journal/index.astro`, `src/pages/journal/[slug].astro`, `src/pages/rss.xml.ts`
  - **Acceptance:** `/journal` lists non-draft posts sorted newest-first with accessible category filtering; `/journal/[slug]` renders MDX with TOC anchors (`#new`, `#upgrade`, `#links`); `/rss.xml` emits valid RSS 2.0.
  - **Verify:** `mise run check && mise run build`
  - **Handoff:** Orchestrator → `T10`–`T12`

- [ ] **T10: Implement Studio (`/studio`) page**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `frontend-ui-engineering`, `incremental-implementation`
  - **Depends on:** `CP1`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (static pages & components), cross-checked against `https://docs.astro.build/en/basics/astro-pages/` if needed.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/specs/pages-and-navigation/spec.md`, `design-reference/project/Studio5.dc.html`, `design-reference/png/Studio — dark.png`
  - **Files (1):** `src/pages/studio.astro`
  - **Acceptance:** Includes `#philosophy` and all studio principles (`Simple over sprawling`, `Designed on purpose`, `Open source by default`, `Yours to own`, `Real problems first`), responsive across dark/light/390px mobile.
  - **Verify:** `mise run check && mise run build`
  - **Handoff:** Orchestrator → `CP2`

- [ ] **T11: Implement Community (`/community`) page**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `frontend-ui-engineering`, `incremental-implementation`
  - **Depends on:** `CP1`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (static pages & external links), cross-checked against `https://docs.astro.build/en/basics/astro-pages/` if needed.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/specs/pages-and-navigation/spec.md`, `design-reference/project/Community5.dc.html`, `design-reference/png/Community — dark.png`
  - **Files (1):** `src/pages/community.astro`
  - **Acceptance:** Renders configured community channels matching `Community5.dc.html`; external target links include `rel="noopener noreferrer"`.
  - **Verify:** `mise run check && mise run build`
  - **Handoff:** Orchestrator → `CP2`

- [ ] **T12: Implement Press Kit (`/press`) and 404 (`/404`) pages + copyable bios**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `frontend-ui-engineering`, `accessibility-engineering`, `incremental-implementation`
  - **Depends on:** `CP1`, `T03`
  - **Docs (Context7 + Official):** Context7 `/withastro/docs` (custom 404 page & `public/` downloads), cross-checked against `https://docs.astro.build/en/basics/astro-pages/#custom-404-error-page`.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/specs/pages-and-navigation/spec.md`, `design-reference/project/Press5.dc.html`, `design-reference/project/NotFound5.dc.html`
  - **Files (4):** `src/components/PressCopyButton.tsx`, `src/pages/press.astro`, `src/pages/404.astro`, `public/press/`
  - **Acceptance:** `/press` supports clipboard bio copy with `aria-live="polite"` feedback and direct asset downloads in `/press/`; `/404` emits `dist/404.html` matching `NotFound5.dc.html` ("This unit isn't in the rack.").
  - **Verify:** `mise run check && mise run build`
  - **Handoff:** Orchestrator (`hydrogen`) → `CP2`

- [ ] **CP2: Checkpoint Full Pages, Feeds & Visual Parity**
  - **Role / Model:** Orchestrator (`hydrogen` validation → `Gemini` approval)
  - **Skills:** `code-review-and-quality`
  - **Depends on:** `T08`, `T09`, `T10`, `T11`, `T12`
  - **Acceptance:** Confirm `dist/` contains all 8 routes + `rss.xml` + `sitemap-index.xml` + `404.html`; verify contrast and visual parity against `design-reference/png/` (dark, light, 390px mobile).
  - **Verify:** `mise run check && mise run lint && mise run build`

---

## Phase 4: Automated Testing & Accessibility

- [ ] **T13: Write unit & component tests for Content Collections, Rack island, and RSS**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `test-driven-development`, `accessibility-engineering`
  - **Depends on:** `CP2`
  - **Docs (Context7 + Official):** Check installed `vitest` and `astro` versions in `package.json`, query Context7 `/withastro/docs` (`Testing Astro with Vitest`), and verify against `https://docs.astro.build/en/guides/testing/` and `https://vitest.dev/guide/`.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/specs/rack-component/spec.md`, `openspec/changes/rack-and-host-web-v1/specs/journal-and-rss/spec.md`
  - **Files (3):** `tests/rack.test.tsx`, `tests/content.test.ts`, `tests/rss.test.ts`
  - **Acceptance:** Tests verify all 5 Rack slots (`UNIT-01` Mando + `UNIT-02`..`05` empty), readout updates on hover/focus/blur, `aria-label` attributes, `products`/`journal` schemas, and valid `/rss.xml` output.
  - **Verify:** `mise run test`
  - **Handoff:** `Gemini` → `T14`

- [ ] **T14: Add route, accessibility, and theme persistence E2E smoke checks**
  - **Role / Model:** Implementer (`Gemini`)
  - **Skills:** `test-driven-development`, `accessibility-engineering`
  - **Depends on:** `T13`
  - **Docs (Context7 + Official):** Check `@playwright/test` / `@testing-library/react` versions, query Context7 `/withastro/docs`, and verify against `https://docs.astro.build/en/guides/testing/#end-to-end-testing` and `https://playwright.dev/docs/intro`.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/specs/design-system/spec.md`, `openspec/changes/rack-and-host-web-v1/specs/pages-and-navigation/spec.md`
  - **Files (2):** `tests/routes.spec.ts`, `package.json`
  - **Acceptance:** All 8 routes return 200 (missing routes return 404) with zero console errors or broken internal links; theme (`dark` → `light` → `system`) persists in `localStorage` across reload; zero horizontal overflow at `390px` and `1440px`.
  - **Verify:** `mise run test && mise run build`
  - **Handoff:** `GLM` → `T15`

---

## Phase 5: GLM Security Audit & Final V1 Closure

- [ ] **T15: Full Security Audit (`GLM`)**
  - **Role / Model:** Security Auditor (`GLM`)
  - **Skills:** `security-and-hardening`
  - **Depends on:** `T14`
  - **Docs (Context7 + Official):** Cross-check `https://pnpm.io/cli/audit` and `https://docs.astro.build/en/guides/security/`.
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/specs/build-and-security/spec.md`
  - **Files to Audit:** `package.json`, `pnpm-lock.yaml`, `src/content/`, `src/layouts/BaseLayout.astro`, `src/components/`, `src/pages/`
  - **Acceptance:** `mise run security:audit` passes without High/Critical vulnerabilities; zero XSS vectors in MDX/HTML; `<head>` theme script free of `eval` or untrusted input; `rel="noopener noreferrer"` on external target links; `gitleaks` reports zero secrets; zero destructive commands in repo scripts.
  - **Verify:** `mise run security:audit && mise run security:secrets`
  - **Handoff:** `Gemini` (if remediations needed) or Orchestrator → `CP3`

- [ ] **CP3: Checkpoint Security Approval**
  - **Role / Model:** Security Auditor (`GLM`) → Orchestrator (`Gemini`)
  - **Skills:** `code-review-and-quality`
  - **Depends on:** `T15`
  - **Acceptance:** All High/Medium security findings resolved and re-verified.

- [ ] **T16: Final OpenSpec validation, end-to-end verification, and V1 closure**
  - **Role / Model:** Orchestrator (`hydrogen` + `Gemini`)
  - **Skills:** `code-review-and-quality`, `git-workflow-and-versioning`
  - **Depends on:** `CP3`
  - **Spec Refs:** `openspec/changes/rack-and-host-web-v1/`
  - **Files (1):** `openspec/changes/rack-and-host-web-v1/tasks.md`
  - **Acceptance:** `mise run spec:validate` passes; `mise run check && mise run lint && mise run test && mise run build` passes after final edit; `develop` working tree is clean (`.zip` and `design-reference/` ignored).
  - **Verify:** `mise run spec:validate && mise run check && mise run lint && mise run test && mise run build && git status`
  - **Handoff:** User review & commit on `develop`
