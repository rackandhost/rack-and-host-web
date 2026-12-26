# journal-and-rss Specification

## Purpose

Define Markdown/MDX publishing for the Journal, category filtering, article Table of Contents, and RSS/Sitemap generation.

## Requirements

### Requirement: Typed Journal Content Collection
Journal entries SHALL be stored in `src/content/journal/` as `.md` or `.mdx` files validated at build time via `src/content.config.ts`.

#### Scenario: Initial Mando v3.0.0 article
- **WHEN** the site builds with `mando-v3-0-0.mdx` ("Mando v3.0.0: a new look", `Dec 6, 2026`, category `updates`)
- **THEN** `/journal` lists the entry with category filtering and `/journal/mando-v3-0-0` renders the article with `#new`, `#upgrade`, and `#links` section anchors

#### Scenario: Mando v3.0.1 patch release article
- **WHEN** the site builds with `mando-v3-0-1.mdx` ("Mando v3.0.1: Node 24 and dependency updates", `Dec 22, 2026`, category `updates`)
- **THEN** `/journal` and `/rss.xml` list it before the v3.0.0 entry, and `/journal/mando-v3-0-1` renders the article with `#changes`, `#quality`, `#upgrade`, and `#links` section anchors

#### Scenario: Invalid frontmatter at build time
- **WHEN** a Journal file is missing required schema fields (`title`, `description`, `pubDate`, `category`)
- **THEN** `astro check` / `astro build` fails cleanly with a Zod validation error

### Requirement: RSS and Sitemap Feeds
The build SHALL emit `/rss.xml` and `/sitemap-index.xml`.

#### Scenario: Fetching the RSS feed
- **WHEN** a client requests `/rss.xml`
- **THEN** a valid RSS 2.0 XML document is returned containing all non-draft Journal entries sorted newest-first

### Requirement: Native Heading Extraction and Typed Product Metadata
Article Table of Contents generation and product showcase/press metadata SHALL come from native Astro/MDX `headings` (with optional typed frontmatter `toc` for custom anchor IDs) and typed `products` Content Collection entries plus `src/data/site.ts`.

#### Scenario: Generating article TOC without regex HTML parsing
- **WHEN** `/journal/mando-v3-0-0` builds from `src/content/journal/mando-v3-0-0.mdx`
- **THEN** the Table of Contents renders `#new`, `#upgrade`, and `#links` anchors cleanly without regex-scraping raw HTML `<h2>` strings, and standard Markdown/MDX entries without explicit `toc` derive level-2 entries from `render(post).headings`

#### Scenario: Driving showcase and studio pages from typed collections and site data
- **WHEN** Home, `/products`, `/press`, `/community`, and `Footer` render studio or Mando metadata
- **THEN** product highlights, screenshot tabs, release metadata, and studio links are read from `products` entries and `src/data/site.ts` with zero duplicate hardcoded copies, backed by unit tests for `MandoShowcase`, `PressCopyButton`, and `src/lib/*`
