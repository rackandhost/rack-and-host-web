# Proposal: Resolve transitive selector-library vulnerabilities (`fix-svgo-selector-vulnerabilities`)

## Why
`mise run security:audit` reports 2 high and 7 moderate findings in `domutils` and `css-what`, both reached through `astro > svgo`. The canonical specification requires zero high or critical findings.

## What Changes
- Add `pnpm-workspace.yaml` with overrides scoped to `svgo@4.1.0`: `css-select@^7.0.0` (which requires `domutils@^4`) and `css-what@^8.1.0`.
- Regenerate `pnpm-lock.yaml`.

## Capabilities

### Modified Capabilities
- `build-and-security`: adds the rules for overriding a vulnerable transitive dependency.

## Impact
Build-time dependencies only; nothing ships to the browser. No new direct dependency.

## Out of Scope (Deferred V2)
Upgrading Astro or other direct dependencies.

## Boundaries
- **Always:** scope overrides to the affected parent; verify the parent's behavior.
- **Ask First:** commit, push, merge or PR.
- **Never:** blanket or forced audit fixes; destructive commands.

## Milestones
Override and verification: Orchestrator / Implementer. Security gate: `claude-sonnet-5-6` subagent, at user request instead of GLM.
