# Technical Design: Rack & Host Studio Website (V1)

## Architecture Overview
- **Rendering Mode**: Astro static site generation (`output: 'static'`) outputting clean HTML/CSS/assets to `dist/`.
- **Islands Architecture**: Zero client JS by default; **React islands** (`@astrojs/react`, `client:load` or `client:visible`) used only where rich interactive state is required (e.g. interactive `Rack` readout/hover/focus if implemented as a React island, or interactive Journal category filter / Press copy actions). Prefer lightweight vanilla progressive enhancement where React is unnecessary, and React islands where component state improves maintainability.
- **Integrations**:
  - `@astrojs/mdx` — MDX support for Journal articles
  - `@astrojs/react` — React island runtime
  - `@astrojs/rss` — `/rss.xml` endpoint generated from `journal` collection
  - `@astrojs/sitemap` — automatic `/sitemap-index.xml`

## Content Model (`src/content.config.ts`)
Using Astro's `glob()` loader and `z` from `astro/zod` (verified via Context7 `/withastro/docs`):
- **`products` collection** (`src/content/products/*.md` or `.json`):
  - `unitId`: string (e.g. `"UNIT-01"`)
  - `slot`: number (1..5)
  - `name`: string (`"Mando"`)
  - `version`: string (`"v3.0.0"`)
  - `status`: enum (`"Stable"`, `"Beta"`, `"Alpha"`)
  - `license`: string (`"GPL-3.0"`)
  - `accent`: hex string (`"#CBA6F7"`)
  - `summary`: string
  - `href`: url (`"https://getmando.rackandhost.com"`)
  - `releasesHref`: url (`"https://getmando.rackandhost.com/releases"`)
  - `repoHref`: url (`"https://github.com/rackandhost/getmando"`)
- **`journal` collection** (`src/content/journal/*.{md,mdx}`):
  - `title`: string
  - `description`: string
  - `pubDate`: coerced Date
  - `updatedDate`: optional coerced Date
  - `category`: enum (`"updates"`, `"engineering"`, `"studio"`)
  - `tag`: string (e.g. `"Mando · Release"`)
  - `heroImage`: optional string (referencing `src/assets/` or `public/`)
  - `draft`: boolean (default `false`)

## Design Tokens & Theming
Extracted directly from `design-reference/project/Home4.dc.html` & `Guide02.dc.html`:
- **Dark Theme (Default `[data-theme="dark"]`)**:
  - `--bg: #121212`, `--grid: rgba(255,255,255,0.035)`, `--surface: #1A1A1A`, `--surface-2: #222222`
  - `--line: #2C2C2C`, `--line-2: #3A3A3A`, `--text: #F2F2F2`, `--text-2: #B4B4B4`, `--text-3: #8C8C8C`
  - `--accent: #18FDC4`, `--accent-ink: #18FDC4`, `--focus-ring: #18FDC4`, `--on-accent: #062B22`
  - `--btn-bg: #F2F2F2`, `--btn-ink: #121212`, `--chassis: #161616`, `--chassis-rack: #0C0C0C`, `--chassis-line: #2A2A2A`, `--screw: #3A3A3A`, `--led-ring: #2A2A2A`
- **Light Theme (`[data-theme="light"]`)**:
  - `--bg: #F3F3F2`, `--grid: rgba(0,0,0,0.045)`, `--surface: #FFFFFF`, `--surface-2: #E9E9E7`
  - `--line: #D9D9D6`, `--line-2: #C6C6C3`, `--text: #141414`, `--text-2: #404040`, `--text-3: #5C5C5C`
  - `--accent: #18FDC4`, `--accent-ink: #00765B`, `--focus-ring: #00765B`, `--on-accent: #062B22`
  - `--btn-bg: #141414`, `--btn-ink: #F3F3F2`, `--chassis: #161616`, `--chassis-rack: #D6D6D3`, `--chassis-line: #BDBDBA`, `--screw: #A3A3A0`, `--led-ring: #141414`
- **No-FOUC Theme Boot Script**:
  - Small deterministic inline script in `<head>` (`is:inline`) reading `localStorage.getItem('rh-theme')` (`system` | `dark` | `light`, defaulting to `dark` as specified in `Home4.dc.html`), resolving `prefers-color-scheme: light`, and setting `data-theme` + `data-theme-mode` on `<html>` before first paint.
  - Keep the inline script minimal, deterministic, and free of any user-controlled input or `eval` (audited by `GLM`).
- **Fonts**:
  - `Manrope` (200..800), `Inter` (400, 500, 600), `JetBrains Mono` (400, 500, 600).
  - Self-hosted via `@fontsource-variable/manrope`, `@fontsource/inter`, `@fontsource/jetbrains-mono` (zero external font tracking, offline-safe, deterministic performance).

## Directory Layout
```text
rack-and-host-web/
├── mise.toml
├── package.json
├── pnpm-lock.yaml
├── astro.config.mjs
├── tsconfig.json
├── public/
│   ├── favicon.svg
│   ├── og-default.png
│   └── press/                  # Downloadable brand assets for Press Kit
├── src/
│   ├── assets/                 # Optimized images from design-reference/project/assets/
│   ├── content.config.ts
│   ├── content/
│   │   ├── products/
│   │   │   └── mando.md
│   │   └── journal/
│   │       └── mando-v3-0-0.mdx
│   ├── styles/
│   │   ├── tokens.css
│   │   └── global.css
│   ├── layouts/
│   │   ├── BaseLayout.astro
│   │   └── ArticleLayout.astro
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   ├── ThemeToggle.astro
│   │   ├── Rack.tsx            # Interactive React island
│   │   ├── UnitHeader.astro
│   │   └── PressCopyButton.tsx # Optional small island or progressive script
│   └── pages/
│       ├── index.astro
│       ├── products.astro
│       ├── journal/
│       │   ├── index.astro
│       │   └── [slug].astro
│       ├── studio.astro
│       ├── community.astro
│       ├── press.astro
│       ├── 404.astro
│       └── rss.xml.ts
└── tests/
    ├── rack.test.tsx
    ├── content.test.ts
    └── routes.spec.ts
```

## Static Output & Security Notes
- `pnpm run build` emits a self-contained static bundle into `dist/` (including `404.html`, `rss.xml`, and `sitemap-index.xml`); deployment is handled manually outside this repository.
- Security posture audited by `GLM`: zero `eval` / dynamic HTML injection, `rel="noopener noreferrer"` on external target links, clean `pnpm audit`, and `gitleaks` verification.

## Dependency Graph & Parallelization
```text
Phase 0 (Bootstrap: T01 → T02)
   │
   ├── Phase 1 (Assets, Tokens & Base Chrome: T03-T05) ──► CP1 (hydrogen + Orquestador)
   │       │
   │       ├── Phase 2 (Content Collections, Rack, Home & Products: T06-T08)
   │       │       │
   │       │       └── Phase 3 (Journal, Studio, Community, Press, 404 & RSS: T09-T12) ──► CP2 (hydrogen + Orquestador)
   │       │
   │       └── Phase 4 (Tests & Accessibility: T13-T14)
   │
   └── Phase 5 (GLM Security Audit & V1 Closure: T15-T16) ──► CP3 (GLM) ──► T16 (Final Closure)
```
- **Safe to parallelize after CP1**: `T06` and `T10`–`T12` touch disjoint files; `T06` (`products` + `journal` collection contract) unlocks `T07`–`T09`.
- **Sequential gates**: `T01` → `T02` must finish first; `T15` (`GLM`) runs after `T14` so all dependencies, MDX, scripts, and routes are audited before `T16` closure.

## Risks and Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| Visual drift between HTML/CSS and `.dc.html` / PNG artboards | Medium | Cross-check spacing, hex tokens (`TOK.dark`/`TOK.light`), and 390px/1440px layouts against `design-reference/png/` at `CP1` and `CP2`. |
| Unintended global tool usage instead of `mise` | Medium | Enforce `mise exec --` / `mise run` in `AGENTS.md` and every task's verification block. |
| Destructive command accidentally run | High | Explicit prohibition in `AGENTS.md`, `proposal.md`, and `tasks.md`; use edits/overwrites only. |
| Context7 lagging behind installed Astro/Vitest version | Medium | Two-step docs policy: verify version (`pnpm view` / `package.json`), query Context7 with exact version, and cross-check official docs (`docs.astro.build`, `vitest.dev`). |
