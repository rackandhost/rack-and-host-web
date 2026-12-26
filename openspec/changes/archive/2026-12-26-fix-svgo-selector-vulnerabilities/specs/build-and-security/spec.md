## ADDED Requirements

### Requirement: Scoped Transitive Dependency Overrides
When an upstream package declares a range that excludes the patched release of a vulnerable dependency, the project SHALL pin the patched release with a `pnpm` override scoped to that parent package and version.

#### Scenario: Patching the selector libraries used by svgo
- **WHEN** `mise run security:audit` runs with the lockfile resolved through `pnpm-workspace.yaml`
- **THEN** `svgo` resolves `css-select` 7 or later, `css-what` 8.1 or later and `domutils` 4.1 or later, the audit reports zero vulnerabilities at `moderate` level or above, and `mise run build` succeeds
