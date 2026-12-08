# design-system Specification

## Purpose

Define the visual tokens, typography, layout grid, responsive breakpoints, theme switching, and accessibility standards matching `design-reference/project/Guide00.dc.html`–`Guide07.dc.html` and `Home4.dc.html`.

## Requirements

### Requirement: Theme Tokens and Three-Mode Switcher
The site SHALL support `dark` (default), `light`, and `system` themes matching `TOK.dark` and `TOK.light` in `design-reference/project/Home4.dc.html`.

#### Scenario: Initial visit with no saved preference
- **WHEN** a visitor loads any page with an empty `localStorage`
- **THEN** the `<html>` element resolves to `data-theme="dark"` before first paint with `#121212` background and `#18FDC4` accent

#### Scenario: Switching between System, Dark, and Light modes
- **WHEN** the user activates the 3-mode theme control (`System` / `Dark` / `Light`)
- **THEN** the chosen mode persists in `localStorage`, updates `data-theme` immediately without page reload, and persists across navigation without flash of unstyled content (FOUC)

### Requirement: Typography and Container Grid
The site SHALL load `Manrope`, `Inter`, and `JetBrains Mono`, and constrain primary content to `max-width: 1280px` with responsive inline padding `clamp(20px, 4vw, 48px)`.

#### Scenario: Desktop and Mobile Viewports
- **WHEN** rendered at `1440px` desktop or `390px` mobile width
- **THEN** there is zero horizontal overflow, navigation collapses cleanly to mobile navigation, and visual structure matches `design-reference/png/` artboards

### Requirement: Accessibility and Reduced Motion
The site SHALL conform to WCAG 2.2 AA contrast ratios, visible `:focus-visible` outlines (`2px solid` using `#18FDC4` on dark/charcoal surfaces and `#00765B` on light surfaces so non-text contrast stays >= 3:1), minimum `44px` interactive targets, and `@media (prefers-reduced-motion: reduce)`.

#### Scenario: Reduced motion preference enabled
- **WHEN** the browser reports `prefers-reduced-motion: reduce`
- **THEN** CSS animations (such as Rack LED pulse and caret blink) and transitions are disabled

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
