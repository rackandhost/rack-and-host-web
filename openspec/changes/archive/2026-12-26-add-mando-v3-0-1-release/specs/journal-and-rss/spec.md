## MODIFIED Requirements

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
