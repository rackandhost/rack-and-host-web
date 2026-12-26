# Design

## Context
The `products` collection is the source of the current version for Home, the Rack, `/products`, `/press` and `404`. Journal entries are picked up by `/journal`, `/journal/[slug]`, Home and `/rss.xml` without code changes.

Source: <https://getmando.rackandhost.com/releases/v3.0.1/>

## Decisions
- The new article uses the existing MDX structure (`article-steps`, `article-links`, explicit `toc`), with anchors `#changes`, `#quality`, `#upgrade` and `#links`.
- It reuses the v3 hero screenshot: the release notes state the dashboard is unchanged.
- The existing `404` and `press` fallbacks are bumped in place; no new abstraction.

## Risks
- Tests that assert the number of journal entries change with every article. They are updated to two entries.
