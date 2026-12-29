# HAP-010: Set up continuous deployment in the deployment repo

| Field | Value |
|---|---|
| State | BACKLOG |
| Priority | P0 |
| Size | M |
| Areas | architecture, security |
| Gate | plan-approval |
| Depends on | HAP-008 |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | — |

## Goal
Merging a Hapitown release PR updates the home server on its own and restores the previous version when the new one is unhealthy.

## Scope reference
- `docs/migration-mmlabs.md` §3 (HAP-010) and §4.
- `work/decisions.md` D1–D6.

## Scope
- One setup PR in `mmlabs-online/deployment`: `apps/hapitown/compose.yml`, `deploy-hapitown.yml`, CODEOWNERS.
- The place where Ming adds the database (M-3).

## Out of scope
- `release.env` (written by HAP-009), Cloudflare hostname, staging.

## Acceptance criteria
- [ ] The deploy order is: check the pinned image, write the env file, pull, back up, migrate, replace, wait for `/readyz`.
- [ ] If the backup or migration fails, the old version keeps running.
- [ ] If the new version is unhealthy, the previous one is restored and the revert is pushed; the run stays red.
- [ ] No port is published; `hapitown` joins `web` and `db`, and `migrate` joins only `db`.
- [ ] Old and new containers never write at the same time, and the old one has 30 seconds to stop.
- [ ] With no `release.env` the deploy skips without error; `pr-scope` and `volume-safety` pass.

## Technical notes
- The PR is in `mmlabs-online/deployment`, not here. Its branch must not be named `release/…`. Ticket files stay in this repo.
- Pattern: `deploy-simap.yml` and `apps/simap/`, without Google Drive and AI settings.
- Agents never create, read or commit a password: Ming runs `add-app-db.sh hapitown` (M-3).

## Test plan
- `docker compose config` with a sample `release.env`; shell and workflow syntax checks; `ops/check-volume-safety.sh`. The first real run is M-4.
- Never use live town data or port 3210.

## Notes / answers from Ming
- 2026-12-29: Ming approved the migration plan and its defaults. Each ticket's own plan still needs approval.

## Handoff
