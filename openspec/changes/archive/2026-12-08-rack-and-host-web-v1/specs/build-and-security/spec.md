# Spec: Static Build Integrity and Security Hardening

## Purpose
Define static build output integrity, client-side XSS/link hygiene, dependency auditing, and non-destructive operational safeguards (deployment is handled manually outside this repository).

## ADDED Requirements

### Requirement: Self-Contained Static Output Integrity
The build SHALL produce a clean, self-contained static site in `dist/` with custom `404.html`, `/rss.xml`, `/sitemap-index.xml`, and zero third-party runtime tracking.

#### Scenario: Building static output
- **WHEN** `mise run build` completes
- **THEN** `dist/` contains all 8 routes, `404.html`, `rss.xml`, `sitemap-index.xml`, and bundled local `@fontsource` fonts

### Requirement: Client-Side and Content Security Hygiene
All pages, MDX articles, inline theme script, and external links SHALL avoid XSS vectors and unsafe dynamic execution.

#### Scenario: Auditing generated HTML and components
- **WHEN** `GLM` audits `src/layouts/`, `src/components/`, and `src/content/`
- **THEN** there is zero `eval`/`new Function`, zero unescaped `set:html` on untrusted data, and external target links use `rel="noopener noreferrer"`

### Requirement: Supply-Chain and Non-Destructive Safeguards
All dependencies SHALL be audited and all agent work SHALL obey zero destructive commands.

#### Scenario: Dependency audit and secret scan gate
- **WHEN** `mise run security:audit` and `gitleaks` run after lockfile changes
- **THEN** zero high/critical vulnerabilities exist and `gitleaks` reports zero leaked secrets

#### Scenario: Mandatory pre-commit and pre-push secret scan
- **WHEN** preparing any `git commit` or `git push`
- **THEN** `mise run security:secrets` (`gitleaks git`, `gitleaks protect --staged`, and `gitleaks detect --no-git`) MUST execute and report zero leaked secrets before committing or pushing
