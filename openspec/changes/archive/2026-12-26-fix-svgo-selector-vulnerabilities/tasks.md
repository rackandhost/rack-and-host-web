# Tasks: Resolve transitive selector-library vulnerabilities

- [x] **V01: Override svgo's selector libraries**
  - **Role / Model:** Orchestrator / Implementer
  - **Skills:** `security-and-hardening`
  - **Depends on:** None
  - **Docs:** `https://pnpm.io/settings/dependency-resolution`
  - **Files (3):** `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `AGENTS.md`
  - **Acceptance:** The audit is clean and `svgo` selector plugins produce the same output as before.
  - **Verify:** `mise run security:audit && mise run check && mise run lint && mise run test && mise run build`

- [x] **V02: Security audit gate**
  - **Role / Model:** Security Auditor (`claude-sonnet-5-6` subagent, at user request instead of `GLM`)
  - **Skills:** `security-and-hardening`
  - **Depends on:** `V01`
  - **Docs:** `AGENTS.md` Security Model.
  - **Files (0):** read-only
  - **Acceptance:** No High/Critical findings; new packages are GPL-3.0 compatible; zero secrets.
  - **Verify:** `mise run security:audit && mise run security:secrets`

## Security audit result (2026-12-26)
PASS: no findings; `security:audit` clean; `gitleaks` reports no leaks.
