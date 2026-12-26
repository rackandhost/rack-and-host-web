# Proposal: Rack & Host Studio Website (V1)

## Objective
Build and ship the production **Rack & Host** studio website (`rack-and-host-web`) as a fast, accessible, static-first **Astro** web application faithfully implementing the approved `v4` website and brand guidelines found in `design-reference/`.

The website introduces Rack & Host as an independent software studio building thoughtful, open-source self-hosted tools, showcasing **Mando** (`UNIT-01`, `v3.0.0`, `GPL-3.0`) inside the interactive **Rack** system, along with Products, Journal (Markdown/MDX + RSS), Studio, Community, Press Kit, and 404 pages.

## Scope (V1)
- **Local Toolchain (`mise`)**: Pin `node@24`, `pnpm@10`, and `npm:@fission-ai/openspec` inside `mise.toml` with standardized `mise run` tasks.
- **8 Routes (Dark default + Light + System theme)**:
  1. `/` — Home (`Home4.dc.html`, `HomeLight4.dc.html`, `HomeDark4Mobile.dc.html`, `HomeLight4Mobile.dc.html`)
  2. `/products` — Products (`Products5*.dc.html`)
  3. `/journal` — Journal index with category filtering (`Journal5*.dc.html`)
  4. `/journal/[slug]` — Journal article view with TOC & anchor links (`Article5*.dc.html`)
  5. `/studio` — Studio & Philosophy (`Studio5*.dc.html`)
  6. `/community` — Community channels (`Community5*.dc.html`)
  7. `/press` — Press Kit with copyable bios & downloadable brand assets (`Press5*.dc.html`)
  8. `/404` — Custom 404 (`NotFound5*.dc.html`)
- **Interactive Rack System**: Faithful implementation of `Rack4.dc.html` driven by a `products` Content Collection (`UNIT-01` Mando + open bays), hover/focus readout, keyboard navigation, and `prefers-reduced-motion` support.
- **Content Collections & Feeds**: `src/content.config.ts` using Astro `glob()` loader for `products` and `journal`, plus `/rss.xml` (`@astrojs/rss`) and `/sitemap-index.xml` (`@astrojs/sitemap`).
- **Static Output**: Clean static bundle in `dist/` (manual deployment handled outside this repository).

## Out of Scope (Deferred to V2)
- **Internationalization (i18n / Spanish translation)**: V1 is English-only, faithful to the design copy; multi-locale routing deferred to V2.
- **Backend APIs / Forms / Newsletter subscription server**: `#follow` and contact links remain static/external (RSS, GitHub, email) with zero server state in V1.
- **Headless CMS / Admin UI**: Content is authored directly as typed Markdown/MDX/data files in Git.
- **Additional Rack units beyond Mando**: Empty bays (`UNIT-02`..`UNIT-05`) stay open until future products ship.

## Boundaries
- **Always do**:
  - Use `mise exec -- ...` / `mise run ...` for every command.
  - Follow the 2-step documentation rule: verify package versions (`pnpm view` / `package.json`), query Context7 with that version, and cross-check official docs (`docs.astro.build`, `vitest.dev`, `mise.jdx.dev`) when needed.
  - Respect the multi-model role split: Orchestrator & Implementer (`Gemini` + `hydrogen`), Security Auditor (`GLM`).
  - Run `check`, `lint`, `test`, `build`, and `security:audit` before checkpoints.
  - Run `mise run security:secrets` (`gitleaks`) and verify zero leaks before every `git commit` and `git push`.
- **Ask first**:
  - Adding runtime/production npm dependencies not listed in `design.md`.
  - Merging `develop` into `main` or pushing tags/releases.
- **Never do**:
  - **NEVER execute destructive commands** (`rm`, `rm -rf`, `git reset --hard`, `git clean`, deleting the 3 `.zip` files, etc.).
  - Never install dependencies globally (`npm i -g`, etc.).
  - Never use `eval`/`unsafe-eval` or commit secrets/tokens.
