# HAP-009: Release a version from a release branch

| Field | Value |
|---|---|
| State | BACKLOG |
| Priority | P0 |
| Size | S |
| Areas | security |
| Gate | plan-approval |
| Depends on | HAP-008 |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | — |

## Goal
Pushing `release/X.Y.Z` builds the image and opens the deployment PR with no other manual step.

## Scope reference
- `docs/migration-mmlabs.md` §3 (HAP-009) and §4.
- `work/decisions.md` D1–D6.

## Scope
- `.github/workflows/release.yml` and the release log script, copied from simap and adapted.
- Release steps and the secret names in `README.md`.

## Out of scope
- Staging builds; deploying (HAP-010).

## Acceptance criteria
- [ ] Only `release/X.Y.Z` branches release; the version must be new, higher than every tag, and on `main` (or a hotfix of the latest release).
- [ ] The run creates tag `vX.Y.Z`, pushes `mingming21400/hapitown` and smoke-tests the exact pushed digest before opening a PR.
- [ ] It opens `release/hapitown-vX.Y.Z` on `mmlabs-online/deployment`, changing only `apps/hapitown/release.env` with the image pinned by digest.
- [ ] A missing required secret fails early and names the secret, never its value.
- [ ] A missing or failing release log only warns.

## Technical notes
- Files: `.github/workflows/release.yml` (High), `.github/scripts/release_log.py`.
- Secrets (names only): `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, `DEPLOY_REPO_TOKEN`, optional `MMLABS_RELEASE_CREDENTIAL`.
- A real run needs M-2 and M-4. Agents never push `release/*`.

## Test plan
- Guard logic run locally with sample versions; workflow syntax check. The first real run is M-4.
- Never use live town data or port 3210.

## Notes / answers from Ming
- 2026-12-29: Ming approved the migration plan and its defaults. Each ticket's own plan still needs approval.

## Handoff
