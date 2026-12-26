# Proposal: Publish the Mando v3.0.1 release (`add-mando-v3-0-1-release`)

## Why
Mando v3.0.1 shipped on December 22, 2026. The website still presents v3.0.0 as the latest release.

## What Changes
- Set the Mando product entry to `v3.0.1`, released `2026-12-22`.
- Add the Journal article `mando-v3-0-1` and drop the `latest` marker from the v3.0.0 article.
- Keep the press kit bio accurate: the redesign belongs to v3, not to the latest patch.
- Update the version fallbacks, tests and specs that name the current release.

## Capabilities

### Modified Capabilities
- `journal-and-rss`: adds the v3.0.1 article scenario.
- `rack-component`: `UNIT-01` shows `v3.0.1`.

## Impact
Content, `404` and `press` pages, and tests. No new dependencies. Screenshots are unchanged because the patch does not change the interface.

## Out of Scope (Deferred V2)
Screenshot recapture, deriving test fixtures from the collection, i18n.

## Boundaries
- **Always:** use `mise run` / `mise exec --`; take release facts from the published release notes.
- **Ask First:** commit, push, merge or PR.
- **Never:** destructive commands; edits to `design-reference/` or the `.zip` archives.

## Milestones
Content and tests: Orchestrator / Implementer. Security gate: `claude-sonnet-5-6` subagent, at user request instead of GLM.
