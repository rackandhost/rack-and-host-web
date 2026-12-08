# Technical Design: High-Fidelity Media Delivery & Codebase Cleanup (`v1-assets-and-code-cleanup`)

## 1. High-Fidelity Image Delivery (`astro:assets` & Sharp on Astro `7.4.14`)
Verified against installed `astro@7.4.14` (`node_modules/astro/dist/assets/services/sharp.js`), Context7 `/withastro/docs`, `https://docs.astro.build/en/guides/images/`, and `https://web.dev/`:
- **Root cause of blurriness:** Original design export screenshots (`98–172 KB`, `1600×1000` `4:2:0` JPEGs) suffered from initial chroma subsampling on small 10–12px UI typography and double JPEG→WebP compression, and lacked a `2x` HiDPI variant for Retina screens (`1084px` CSS container × `2x` DPR = `2168` physical px).
- **2x Retina PNG Masters & Global Sharp Encoder Defaults (`astro.config.mjs`):**
  - Replace the lossy `1600×1000` JPEG masters in `src/assets/` and `public/press/` with crisp `3200×2000` (`2x`) lossless PNG captures generated from Mando `v3.0.0`.
  - Configure `image.service.config` (`webp: { effort: 6, alphaQuality: 95, smartSubsample: true }`, `jpeg: { mozjpeg: true }`, `png: { compressionLevel: 9 }`) while keeping per-component `quality` props authoritative.
- **Responsive `1x`/`2x` Screenshots (Home `MandoShowcase`, `/products` hero shot, `/journal/mando-v3-0-0` hero):**
  - Emit responsive `1x` (`1600×1000`) + `2x` (`3200×2000`) high-quality WebP (`quality: 95`, `smartSubsample: true`) with `srcset` (`1x, 2x`) on Home (`getImage` passed to `MandoShowcase.tsx`), `/products` (`<Image width={1600} densities={[1, 2]} format="webp" quality={95} />`), and `/journal/mando-v3-0-0` (`ArticleLayout.astro`).
  - Keep `public/press/mando-v3-*.png` (`3200×2000` lossless PNGs) completely untouched for direct press-kit downloads.
- **Proportional HiDPI Raster Logos & Downscaled Thumbnails:**
  - `mando-logo.png` is `882×898` (aspect ratio `~0.982:1`, not exact `1:1`). Always specify only `width` (or proportional `height`) to avoid ~1.8% distortion:
    - Home `MandoShowcase` (`44px` display): pass both `logoSrc` (`1x` `44px`) and `logoSrcSet` (`1x` + `2x` `88px` at `quality: 95`) generated via `getImage` in `index.astro`, with proportional `logoWidth` / `logoHeight`.
    - `/products` (`52px` display): `<Image src={product.data.logo} width={52} densities={[1, 2]} quality={95} loading="eager" />`.
    - `/press` preview card (`110px` height preview): render optimized `<Image src={mandoLogo} width={110} densities={[1, 2]} quality={95} loading="lazy" />` and `<Image src={mandoMocha} width={640} densities={[1, 2]} quality={92} loading="lazy" />` for previews while keeping download `<a href="/press/..." download>` targets pointing to the untouched files in `public/press/`.
    - `/products` 3-up gallery thumbnails (`480px` layout width): `<Image src={shot.image} width={480} densities={[1, 2]} quality={92} loading="lazy" />` (`480w` + `960w`, avoiding upscaling).
- **LCP & Loading Hygiene (`web.dev`):**
  - Apply `loading="eager"` and `fetchpriority="high"` strictly to primary hero/LCP screenshots (`/products` hero shot, `/journal/[slug]` hero image, and `MandoShowcase` active shot).
  - Keep above-the-fold product logos `loading="eager"` and below-the-fold gallery thumbnails/previews `loading="lazy"` with `decoding="async"`.

## 2. Single Source of Truth & Shared Modules
- **`src/data/site.ts`:**
  - Canonical `SITE` metadata (`name`, `domain`, `url`, `tagline`, `ogImage`, `ogImageAlt`, `themeColorDark`, `themeColorLight`, `emails.hello`, `emails.press`, `links.github`, `links.buyMeACoffee`, `links.rss`), primary navigation (`NAV_LINKS`), footer navigation (`FOOTER_NAV`), and studio principles/facts where shared.
- **`src/lib/format.ts`:**
  - Shared UTC `Intl.DateTimeFormat` helpers (`formatShortDate`, `formatLongDate`, `formatIsoDate`) replacing four duplicated inline formatter instances across `index.astro`, `products.astro`, `journal/index.astro`, and `ArticleLayout.astro`.
- **`src/lib/content.ts`:**
  - `getOrderedProducts()` — returns `products` sorted ascending by `slot`.
  - `getPublishedJournalPosts()` — returns non-draft `journal` entries sorted newest-first by `pubDate`.
- **Content Collections (`src/content.config.ts` & `src/content/products/mando.md`):**
  - Enrich `products` schema with `heroScreenshotId`, `heroScreenshotLabel`, `heroScreenshotDotColor`, `heroScreenshotDotBorder`, `heroScreenshotCaption`, structured `screenshots[]` tab metadata (`id`, `label`, `dotColor`, `dotBorder`, `caption`), and `highlights: Array<{ code, title, copy }>`, removing hardcoded `SHOT_META` and `HIGHLIGHTS` from `index.astro` and `MandoShowcase.tsx`.
  - Update `MandoShowcase.tsx` + `index.astro` together in `C02` so `mise run check` stays green at every single task boundary.
  - Add optional `toc: z.array(z.object({ id: z.string(), label: z.string() })).optional()` to `journal` schema and remove unused `externalUrl`.
  - Derive Mando facts/metadata in `press.astro`, `Footer.astro`, and `community.astro` dynamically from `getOrderedProducts()` and `SITE`.

## 3. Shared UI Components & Native MDX TOC (`satteri`)
- **`src/components/BrandLogo.astro`:**
  - Single SVG source for `horizontal-dark`, `horizontal-light`, and `stacked` variants with caller-supplied `maskId` so `<mask>` IDs remain unique across `Header.astro`, `Footer.astro`, and `press.astro`.
- **`src/components/PageHero.astro`:**
  - Shared subpage hero wrapper (`.hero-grid`, `.wrap`, eyebrow + LED dot, `<h1>`, and lead paragraph), replacing duplicated hero markup and `.eyebrow` / `.eyebrow-led` styles across subpages.
- **`src/components/BrowserFrame.astro`:**
  - Shared minimal browser window chrome for product screenshots in Astro pages (`products.astro`), matching `MandoShowcase.tsx`.
- **Native MDX TOC (`src/pages/journal/[slug].astro` & `src/content/journal/mando-v3-0-0.mdx`):**
  - Verified against installed `@astrojs/mdx@8.1.6` and `@astrojs/markdown-satteri@0.4.10`: Astro 7 runs `satteri` (not `unified`/`remarkPlugins`, which is legacy), and `createHeadingIdsPlugin()` only collects HAST `h1..h6` nodes (ignoring JSX `<h2 id="new">` in `.mdx`), while plain Markdown `## What's new` auto-slugs to `#whats-new` instead of the spec-required `#new`.
  - Solution: remove the 50-line regex HTML parser (`decodeBasicEntities` / `matchAll`) completely; prefer `post.data.toc` when declared in typed frontmatter for custom anchor IDs (`#new`, `#upgrade`, `#links` in `mando-v3-0-0.mdx`), falling back cleanly to `headings.filter((h) => h.depth === 2).map(({ slug, text }) => ({ id: slug, label: text }))` for standard Markdown/MDX articles. Zero new dependencies, zero regex HTML parsing.
- **Explicit DOM Hooks (`src/components/UnitHeader.astro`, `src/pages/journal/index.astro`, `src/components/Header.astro`):**
  - Add `data-unit-meta` on `UnitHeader.astro` meta span so `journal/index.astro` updates counts cleanly without reaching into `.uh` / `.uh-meta`.
  - Register `Header.astro` Escape and outside-click listeners once cleanly without nesting global document listeners inside `forEach`.

## 4. Technical SEO, CSS Hygiene & QA Verification
- **Technical SEO (`public/robots.txt`, `BaseLayout.astro`, `ArticleLayout.astro`):**
  - Create `public/robots.txt` (`User-agent: *`, `Allow: /`, `Sitemap: https://rackandhost.com/sitemap-index.xml`).
  - Add `<meta name="theme-color">` (`#121212` for dark / `#F3F3F2` for light media), `og:image:width` (`1200`), `og:image:height` (`630`), `og:image:alt`, `twitter:image:alt`, and `article:published_time` (via `ArticleLayout.astro`).
  - Omit `<link rel="canonical">` when `noindex` is true (`404.astro`).
- **CSS & Config Hygiene (`src/styles/global.css`, `src/styles/tokens.css`, `package.json`, `AGENTS.md`):**
  - Remove orphaned utility aliases from `src/styles/global.css` (`.ch`, `.ed`, `.p3`, `.principle-row`, and unused `.type-*` classes).
  - Preserve canonical design tokens in `src/styles/tokens.css` while aligning repeated hardcoded chassis/radius/motion values across components.
  - Simplify `test` and `test:unit` scripts in `package.json` to `vitest run` (removing redundant `--exclude tests/routes.spec.ts`).
  - Refresh `AGENTS.md` OpenSpec paths (`openspec/specs/`, `openspec/changes/v1-assets-and-code-cleanup/`) and `Last reviewed`.
- **QA-Grade Automated Tests:**
  - Unit tests (`tests/mando-showcase.test.tsx`, `tests/press-copy.test.tsx`, `tests/lib.test.ts`, plus updated `tests/content.test.ts`).
  - Playwright E2E + `@axe-core/playwright` (`tests/routes.spec.ts`):
    - Automated WCAG 2.2 AA (`['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa']`) across all 8 routes in **both `dark` and `light` themes**.
    - Empty-`localStorage` default `dark` resolution even when OS prefers `light`.
    - `MandoShowcase` tab switching (`/`), `/journal` category filtering & empty state, `/press` copy feedback & `/press/*` asset downloads (`HTTP 200`), `/sitemap-index.xml` and `/robots.txt` (`HTTP 200`).
    - Mobile `<details>` nav open/Escape/outside-click at `390px`.
    - Media integrity (`img.complete && img.naturalWidth > 0`, `naturalWidth === 1600` on main screenshots, `srcset` present on HiDPI logos/thumbnails).
    - `prefers-reduced-motion: reduce` animation/transition disabling, zero duplicate `id`s, and zero skipped heading levels (`h1..h6`).

## 5. Dependency Graph
```text
C01 (data/site + lib/format + lib/content)
 ├──► C02 (products/journal schemas + mando.md + MandoShowcase + index + content.test.ts)
 ├──► C03 (BrandLogo + PageHero + BrowserFrame)
 └──► C04 (Sharp config + high-fidelity images: MandoShowcase, index, products, ArticleLayout)
        │
        ▼
      CP1 (Verify images, schemas, and shared primitives)
        │
        ├──► C05 (Refactor chrome + BaseLayout SEO metadata)
        ├──► C06 (Refactor index, products, studio, community, press)
        ├──► C07 (Native MDX TOC + ArticleLayout + journal/index)
        └──► C08 (rss.xml, 404, robots.txt, global.css & tokens cleanup)
               │
               ▼
             C09 (Unit tests: MandoShowcase, PressCopyButton, lib/*)
               │
               ▼
             C10 (@axe-core/playwright WCAG 2.2 AA + full QA E2E + package.json + AGENTS.md)
               │
               ▼
             C11 (GLM Security Audit) ──► CP2 (Final OpenSpec & Five-Axis Closure)
```

## 6. Risks and Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| Visual or contrast regression during component extraction | High | Run `@axe-core/playwright` (`wcag2a..wcag22aa`) in both dark & light themes on all 8 routes plus overflow checks at `390px`/`1440px`. |
| Changing `#new`, `#upgrade`, `#links` anchor IDs in `mando-v3-0-0.mdx` | High | Keep explicit `#new`/`#upgrade`/`#links` headings with typed frontmatter `toc` and assert exact anchor presence in `tests/routes.spec.ts`. |
| Logo aspect distortion or missed `2x` HiDPI `srcset` | Medium | Omit forced non-proportional height on `mando-logo.png` (`882×898`), emit `densities={[1, 2]}`, and assert `srcset` + `naturalWidth === 1600` in Playwright. |
| `@axe-core/playwright` license or bundle leakage | Low | Installed strictly in `devDependencies` (MPL-2.0, compatible with GPL-3.0, excluded from `dist/`), verified by `GLM` audit in `C11`. |
