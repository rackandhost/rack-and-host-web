# Spec Delta: Static Build Integrity, Media Quality, Technical SEO, and Security Hardening

## Purpose
Ensure high-fidelity media delivery, pre-launch technical SEO crawlability, static build output integrity, and security hygiene.

## ADDED Requirements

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
