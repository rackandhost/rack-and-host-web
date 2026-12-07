# Spec: Journal Content Collection and RSS

## Purpose
Define Markdown/MDX publishing for the Journal, category filtering, article Table of Contents, and RSS/Sitemap generation.

## ADDED Requirements

### Requirement: Typed Journal Content Collection
Journal entries SHALL be stored in `src/content/journal/` as `.md` or `.mdx` files validated at build time via `src/content.config.ts`.

#### Scenario: Initial Mando v3.0.0 article
- **WHEN** the site builds with `mando-v3-0-0.mdx` ("Mando v3.0.0: a new look", `Dec 6, 2026`, category `updates`)
- **THEN** `/journal` lists the entry with category filtering and `/journal/mando-v3-0-0` renders the article with `#new`, `#upgrade`, and `#links` section anchors

#### Scenario: Invalid frontmatter at build time
- **WHEN** a Journal file is missing required schema fields (`title`, `description`, `pubDate`, `category`)
- **THEN** `astro check` / `astro build` fails cleanly with a Zod validation error

### Requirement: RSS and Sitemap Feeds
The build SHALL emit `/rss.xml` and `/sitemap-index.xml`.

#### Scenario: Fetching the RSS feed
- **WHEN** a client requests `/rss.xml`
- **THEN** a valid RSS 2.0 XML document is returned containing all non-draft Journal entries sorted newest-first
