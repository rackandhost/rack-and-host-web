# Tasks: Publish the Mando v3.0.1 release

- [x] **R01: Publish the v3.0.1 content**
  - **Role / Model:** Orchestrator / Implementer
  - **Skills:** `incremental-implementation`
  - **Depends on:** None
  - **Docs:** Release notes at `https://getmando.rackandhost.com/releases/v3.0.1/`; no new library APIs.
  - **Files (5):** `src/content/products/mando.md`, `src/content/journal/mando-v3-0-1.mdx`, `src/content/journal/mando-v3-0-0.mdx`, `src/pages/404.astro`, `src/pages/press.astro`
  - **Acceptance:** The site presents `v3.0.1` as the latest release and lists its article first.
  - **Verify:** `mise run check && mise run lint && mise run build`

- [x] **R02: Update release assertions**
  - **Role / Model:** Orchestrator / Implementer
  - **Skills:** `test-driven-development`
  - **Depends on:** `R01`
  - **Docs:** No new library APIs.
  - **Files (4):** `tests/lib.test.ts`, `tests/content.test.ts`, `tests/rss.test.ts`, `tests/routes.spec.ts`
  - **Acceptance:** Tests cover the new version, feed order, article anchors and accessibility of the new page.
  - **Verify:** `mise run test`

- [x] **R03: Security audit gate**
  - **Role / Model:** Security Auditor (`claude-sonnet-5-6` subagent, at user request instead of `GLM`)
  - **Skills:** `security-and-hardening`
  - **Depends on:** `R02`
  - **Docs:** `AGENTS.md` Security Model.
  - **Files (0):** read-only
  - **Acceptance:** No High/Critical findings; external links use `rel="noopener noreferrer"`; zero secrets.
  - **Verify:** `mise run security:audit && mise run security:secrets`

## Security audit result (2026-12-26)
PASS: no findings; `security:audit` clean; `gitleaks` reports no leaks.
