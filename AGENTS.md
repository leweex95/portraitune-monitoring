# Agent Instructions

## Precedence
Security and privacy > authorized scope and cost > correctness >
architectural integrity > complexity and style.

## Commands
- CI: `.github/workflows/ci.yml`
- Governance: reusable workflow from `leweex95/portraitune`.
- Development: Node.js 22, `npm ci`, then `npm run dev`.
- Build and behavioral checks: `npm run build`, `npm test`, or `npm run check`.
- Browser tests require Playwright Chromium; install with
  `npx playwright install chromium`.
- Core-backed schema and browser tests require Python 3.12 and `uv`; set
  `PORTRAITUNE_CORE_DIR` to a compatible core checkout.
- Runtime API is the versioned loopback core at `127.0.0.1:8765`.
- Update this section whenever setup, test, lint or build commands change.

## Code navigation
- Use Graphify for architectural, dependency and impact-analysis queries.
- Prefer scoped graph queries over exhaustive repository scans.
- Refresh stale graphs incrementally before relying on them.
- Verify graph findings against relevant source files.
- Never load the complete graph or report unnecessarily.
- Never commit generated graph artifacts.
- Fall back to targeted source searches when Graphify is unavailable.

## Architecture and context
- Read `docs/ARCHITECTURE.md` before implementation.
- Use targeted searches; load only task-relevant context.
- `leweex95/portraitune` owns business logic and versioned contracts.
- `leweex95/portraitune-web` owns user-facing presentation.
- `leweex95/portraitune-monitoring` owns operational presentation.
- Frontends consume core contracts without duplicating core logic.
- `leweex95/portraitune/docs/ARCHITECTURE.md` is authoritative for
  shared architecture, contract ownership and cross-repository interfaces.
- The first contract implementation must establish canonical schema paths,
  versioning and compatibility tests in the core repository.
- Frontend architecture documents reference these contracts without
  duplicating their definitions.

## Source organization
- Organize implementation by cohesive business domain.
- Follow the canonical architecture and dependency boundaries.
- Extend existing modules before introducing new modules.
- Search for equivalent functionality before implementing new code.
- Maintain one canonical implementation per responsibility.
- Avoid generic utils, helpers, common and misc dumping grounds.
- Never commit one-time debugging or migration scripts.
- Keep temporary diagnostics outside repository directories.
- Remove superseded implementations and temporary instrumentation.
- Create new domains only when justified by distinct responsibilities.
- Do not create empty packages or speculative directory structures.
- Resolve structural CI violations without artificial code fragmentation.

## Security and privacy
- Never commit credentials, private photographs or personal data.
- Keep private data, runtime outputs and temporary files outside Git.
- Never log raw images, base64 media, private prompts or sensitive payloads.
- Preserve immutable originals and strip sensitive metadata from derivatives.
- Clean up temporary media on success and failure.
- Store generation and editing provenance in private structured records,
  independently of embedded image metadata.
- Preserve required authenticity and content credentials.
- Validate external and model-generated inputs before use.
- Never execute unvalidated model-generated commands, SQL or file writes.
- Tests use fixtures or mocks by default.
- Paid inference is disabled by default.
- Enable it only with explicit user authorization in the task or a
  subsequent approval, `PORTRAITUNE_ALLOW_PAID_INFERENCE=1` and
  configured expenditure limits.
- Agents must not enable paid inference or increase expenditure limits
  without user authorization.
- Missing authorization or capabilities must stop the affected operation
  with an explicit error. Never silently substitute providers or results.

## Implementation and execution
- Implement only requested functionality.
- Prefer existing code and standard-library functionality.
- Avoid speculative abstractions, dependencies and compatibility layers.
- Remove superseded code unless compatibility is required.
- Prefer deterministic orchestration and bounded execution.
- Enforce runtime retries, timeouts and cost limits programmatically.
- During development, allow two retries per operation and three
  diagnostic cycles per unresolved failure.
- Require new evidence before retrying; stop and report blockers.

## Repository hygiene
- Commit only necessary source, tests, configuration and documentation.
- Never commit temporary debugging scripts or generated reports.
- Remove temporary instrumentation before committing.
- Track outstanding work in GitHub Issues and evidence in PRs.
- Update canonical documentation instead of creating competing documents.

## Verification and delivery
- Test changed behavior and relevant integration boundaries.
- Reuse evidence only when its revision, inputs and environment are known
  and affected code, configuration and dependencies remain unchanged.
- Require all mandatory CI checks to pass on the exact PR head.
- Runtime changes require executable behavioral tests in CI.
- Governance-only CI is insufficient evidence of runtime correctness.
- Report skipped, unavailable or unverified checks explicitly.
- Never weaken tests or governance to obtain passing results.
- CI owns complexity measurement and documentation budgets.
- Justify complexity warnings in the PR; human review accepts exceptions.
- Never fragment cohesive code solely to satisfy LOC targets.
- Report verification commands, results, commit SHA and blockers.
- Never merge without explicit authorization.
