# HAP-008: Add CI, the Docker image and safe shutdown

| Field | Value |
|---|---|
| State | IN_PROGRESS |
| Priority | P0 |
| Size | M |
| Areas | architecture, security |
| Gate | plan-approval |
| Depends on | HAP-003 |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | claude@2026-12-29T10:41:51Z |
| PR | — |

## Goal
Every PR is tested automatically and the server ships as an image that can be replaced without losing data.

## Scope reference
- `docs/migration-mmlabs.md` §3 (HAP-008) and §4.
- `work/decisions.md` D1–D6.

## Scope
- `ci.yml`, `Dockerfile`, `.dockerignore`, `scripts/check-image.sh`.
- `/healthz`, `/readyz` and SIGTERM handling.
- CI/CD section in `.claude/loop.config.md`.

## Out of scope
- Release and deploy workflows (HAP-009, HAP-010).

## Acceptance criteria
- [ ] CI runs on PRs and `main` on GitHub-hosted runners: syntax, all tests, Postgres 17 integration tests, image build and smoke test.
- [ ] The image runs as a non-root user on port 3000 for `linux/amd64`, and includes the migration command.
- [ ] The image contains no town data, `.env*`, original art packs, tests or `work/`.
- [ ] `/healthz` reports the process; `/readyz` succeeds only when the writer lock is held and saving works.
- [ ] On SIGTERM the server stops taking actions, saves the last state, releases the lock and exits.
- [ ] Every script, image and song the page requests is served from the image.

## Technical notes
- Files: `Dockerfile`, `server.js` (High), `.github/workflows/ci.yml`.
- Pattern: simap `Dockerfile`, `scripts/check-image.sh`. Hapitown has no browser build step.

## Test plan
- Health answers and shutdown in `server.test.js`; image smoke test in CI.
- Never use live town data or port 3210.

## Notes / answers from Ming
- 2026-12-29: Ming approved the migration plan and its defaults. Each ticket's own plan still needs approval.
- 2026-12-29: Plan approved (2026-12-29), with its points 1 and 2.

## Handoff

### 2026-12-29 — claude — BLOCKED
- Agent calls: 2 (software-architect ×1 130k total, planner ×1 135k total; in/out split not reported)
- Done: consult and plan (`plan.md`, READY).
- In progress / next: Ming approves the plan, then `/run HAP-008` implements it.
- Gotchas: work is on `claude/great-hamilton-2squd9`, the session's mandated branch. Docker ran in the cloud container once `dockerd` was started by hand, so the image can be tried there.
