# Spec Delta: Shared UI Primitives, Token Consistency, Automated A11y, and Dead-Code Hygiene

## Purpose
Consolidate duplicated UI chrome, eliminate orphaned CSS/utility code, and verify WCAG 2.2 AA compliance across dark and light themes via automated auditing.

## ADDED Requirements

### Requirement: Shared UI Primitives, Token Consistency, and Dead-Code Hygiene
Shared chrome (`BrandLogo`, `PageHero`, `BrowserFrame`) and CSS rules SHALL eliminate duplicated page/component markup and unused selectors while preserving exact dark/light/system appearance, WCAG 2.2 AA contrast, reduced motion support, and `390px`/`1440px` responsiveness.

#### Scenario: Consolidating shared primitives without visual regression
- **WHEN** pages and layout chrome render via `BrandLogo.astro`, `PageHero.astro`, and `BrowserFrame.astro`
- **THEN** every route preserves identical landmarks, dark/light/system theme behavior, zero horizontal overflow at `390px` and `1440px`, zero duplicate DOM IDs, zero skipped heading levels, and unique SVG mask IDs

#### Scenario: Automated WCAG 2.2 AA compliance across dark and light themes
- **WHEN** the E2E suite audits all 8 routes in both `dark` and `light` modes using `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22a`, `wcag22aa`) and checks `prefers-reduced-motion: reduce`
- **THEN** zero accessibility violations are reported, animations/transitions disable under reduced motion, and initial empty-`localStorage` visits resolve to `data-theme="dark"`

#### Scenario: Auditing dead code and unused CSS selectors
- **WHEN** `mise run check`, `mise run lint`, and `mise run test` run after cleanup
- **THEN** zero orphaned utility aliases remain in `src/styles/global.css`, zero unused helpers or schema fields remain in `src/`, and all unit and E2E checks pass
