# Spec Delta: Native Heading Extraction, Typed Product Metadata, and Interactive Test Coverage

## Purpose
Replace ad-hoc HTML regex parsing and hardcoded component/page metadata with Astro `satteri` heading metadata, typed collection frontmatter, centralized studio data, and interactive component tests.

## ADDED Requirements

### Requirement: Native Heading Extraction and Typed Product Metadata
Article Table of Contents generation and product showcase/press metadata SHALL come from native Astro/MDX `headings` (with optional typed frontmatter `toc` for custom anchor IDs) and typed `products` Content Collection entries plus `src/data/site.ts`.

#### Scenario: Generating article TOC without regex HTML parsing
- **WHEN** `/journal/mando-v3-0-0` builds from `src/content/journal/mando-v3-0-0.mdx`
- **THEN** the Table of Contents renders `#new`, `#upgrade`, and `#links` anchors cleanly without regex-scraping raw HTML `<h2>` strings, and standard Markdown/MDX entries without explicit `toc` derive level-2 entries from `render(post).headings`

#### Scenario: Driving showcase and studio pages from typed collections and site data
- **WHEN** Home, `/products`, `/press`, `/community`, and `Footer` render studio or Mando metadata
- **THEN** product highlights, screenshot tabs, release metadata, and studio links are read from `products` entries and `src/data/site.ts` with zero duplicate hardcoded copies, backed by unit tests for `MandoShowcase`, `PressCopyButton`, and `src/lib/*`
