# pages-and-navigation Specification

## Purpose

Define all 8 static routes, navigation chrome, semantic landmarks, and metadata matching `design-reference/project/*.dc.html`.

## Requirements

### Requirement: Complete Route Set
The application SHALL serve all 8 routes in English with faithful structure and copy:
- `/` (Home)
- `/products` (Products)
- `/journal` (Journal index)
- `/journal/[slug]` (Journal article detail)
- `/studio` (Studio & Philosophy)
- `/community` (Community channels)
- `/press` (Press kit)
- `/404` (Custom Not Found page)

#### Scenario: Navigating across all primary pages
- **WHEN** a visitor uses the top navigation bar or footer links on desktop or mobile
- **THEN** every internal route resolves to HTTP 200 with matching active navigation state, skip-to-main link (`#main`), and zero broken links

### Requirement: Press Kit Utilities and External Links
The Press Kit page SHALL allow copying studio/product bios and downloading official brand assets without external tracking.

#### Scenario: Copying a press bio
- **WHEN** a visitor clicks a copy action for a studio or product bio on `/press`
- **THEN** the text is copied to the clipboard and visible confirmation state updates accessibly (`aria-live="polite"`)

#### Scenario: External links safety
- **WHEN** any page links to external URLs (`getmando.rackandhost.com`, `github.com/rackandhost`, `buymeacoffee.com/rackandhost`)
- **THEN** links opening in a new tab include `rel="noopener noreferrer"`
