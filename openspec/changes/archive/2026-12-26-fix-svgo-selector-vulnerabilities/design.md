# Design

## Context
`astro` depends on `svgo@^4.1.0`. `svgo@4.1.0` is the latest release and pins `css-select@^6` and `css-what@^7`, so upgrading Astro does not remove the findings. Patched releases are `css-what@8.1.0` and `domutils@4.1.0`, which `css-select@6` cannot use.

## Decisions
- Override `svgo`'s two direct dependencies instead of forcing `domutils` under `css-select@6`: `css-select@7` declares `domutils@^4`, so the resolved tree stays consistent with each package's own ranges below `svgo`.
- Scope the selector to `svgo@4.1.0`, so a later `svgo` release drops the override.
- Use `pnpm-workspace.yaml`, per <https://pnpm.io/settings/dependency-resolution>.

## Risks
- The override crosses major versions that `svgo` does not declare. The new releases are ESM-only and require Node `>=20.19`, which the project's Node 24 satisfies. Verified by comparing `svgo` output for its selector-based plugins before and after.
- Reachability was low before the fix: `svgo` only processes repository-owned SVG files at build time.
