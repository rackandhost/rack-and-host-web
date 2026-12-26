# build-and-security Specification

## Purpose

Define static build output integrity, client-side XSS/link hygiene, dependency auditing, and non-destructive operational safeguards (deployment is handled manually outside this repository).

## Requirements

### Requirement: Self-Contained Static Output Integrity
The build SHALL produce a clean, self-contained static site in `dist/` with custom `404.html`, `/rss.xml`, `/sitemap-index.xml`, and zero third-party runtime tracking.

#### Scenario: Building static output
- **WHEN** `mise run build` completes
- **THEN** `dist/` contains all 8 routes, `404.html`, `rss.xml`, `sitemap-index.xml`, and bundled local `@fontsource` fonts

### Requirement: Client-Side and Content Security Hygiene
All pages, MDX articles, inline theme script, and external links SHALL avoid XSS vectors and unsafe dynamic execution.

#### Scenario: Auditing generated HTML and components
- **WHEN** `GLM` audits `src/layouts/`, `src/components/`, and `src/content/`
- **THEN** there is zero `eval`/`new Function`, zero unescaped `set:html` on untrusted data, and external target links use `rel="noopener noreferrer"`

### Requirement: Supply-Chain and Non-Destructive Safeguards
All dependencies SHALL be audited and all agent work SHALL obey zero destructive commands.

#### Scenario: Dependency audit and secret scan gate
- **WHEN** `mise run security:audit` and `gitleaks` run after lockfile changes
- **THEN** zero high/critical vulnerabilities exist and `gitleaks` reports zero leaked secrets

#### Scenario: Mandatory pre-commit and pre-push secret scan
- **WHEN** preparing any `git commit` or `git push`
- **THEN** `mise run security:secrets` (`gitleaks git`, `gitleaks protect --staged`, and `gitleaks detect --no-git`) MUST execute and report zero leaked secrets before committing or pushing

### Requirement: High-Fidelity Media Delivery
Full-resolution UI screenshots and HiDPI raster logos/thumbnails SHALL preserve visual sharpness without generational lossy re-compression, follow LCP/lazy loading priorities, and keep downloadable press-kit originals untouched.

#### Scenario: Rendering full-size product screenshots
- **WHEN** `mise run build` emits Home (`/`), Products (`/products`), and the Journal article (`/journal/mando-v3-0-0`)
- **THEN** Mando screenshots are built from `3200×2000` PNG masters into responsive `1x` (`1600×1000`) and `2x` (`3200×2000`) high-quality WebP (`quality >= 95`, `smartSubsample: true`) with `srcset`, and primary LCP hero images include `loading="eager"` and `fetchpriority="high"`

#### Scenario: Rendering proportional HiDPI logos and product thumbnails
- **WHEN** `mise run build` emits raster logos (`mando-logo.png`, `882×898`), `/products` gallery thumbnails, and `/press` previews
- **THEN** downscaled images preserve natural aspect ratio, include `1x`/`2x` (`srcset` / `densities={[1, 2]}`) high-quality variants (`quality >= 92`), and `public/press/` download files remain byte-identical to source assets

### Requirement: Technical SEO and Crawlability
The static bundle SHALL provide accurate crawler directives and complete head social/theme metadata without conflicting canonical hints on error pages.

#### Scenario: Providing robots.txt and social/theme metadata
- **WHEN** `mise run build` emits the site
- **THEN** `/robots.txt` returns `HTTP 200` referencing `Sitemap: https://rackandhost.com/sitemap-index.xml`, pages include `<meta name="theme-color">`, `og:image:width`, `og:image:height`, `og:image:alt`, and `twitter:image:alt`, articles include `article:published_time`, and `noindex` pages (`404`) omit `<link rel="canonical">`

### Requirement: Scoped Transitive Dependency Overrides
When an upstream package declares a range that excludes the patched release of a vulnerable dependency, the project SHALL pin the patched release with a `pnpm` override scoped to that parent package and version.

#### Scenario: Patching the selector libraries used by svgo
- **WHEN** `mise run security:audit` runs with the lockfile resolved through `pnpm-workspace.yaml`
- **THEN** `svgo` resolves `css-select` 7 or later, `css-what` 8.1 or later and `domutils` 4.1 or later, the audit reports zero vulnerabilities at `moderate` level or above, and `mise run build` succeeds
