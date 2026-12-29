# HAP-003: Store the town in the shared Postgres

| Field | Value |
|---|---|
| State | MERGED |
| Priority | P0 |
| Size | M |
| Areas | db, architecture, security |
| Gate | plan-approval |
| Depends on | — |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | https://github.com/mmlabs-online/hapitown/pull/2 |

## Goal
The town survives restarts and server loss because its state lives in the shared mmlabs Postgres instead of a local file.

## Scope reference
- `docs/migration-mmlabs.md` §3 (HAP-003).
- `work/decisions.md` D1–D6.

## Scope
- `pg`, `package.json` and a lockfile; forward-only SQL migrations run by a separate command.
- `town_state` (one `json` document with a revision) and `town_history` (one copy per day, 14 days).
- Coalesced asynchronous saves and a single-writer advisory lock.
- Project settings: install step and DB checks in `.claude/loop.config.md`; `db/**` as a High path there and in `.github/risk-tiers.yml`.

## Out of scope
- Splitting the state into tables; changing game rules.
- Importing the old save (HAP-011).

## Acceptance criteria
- [x] With `DATABASE_URL` set, a restart gives back the same town.
- [x] A change is written within 1 second, with one write in flight and the newest state always winning.
- [x] A second process on the same database cannot write.
- [x] A 10-second database outage loses no action. After 30 seconds without a successful write, state-changing actions are refused until saving works again.
- [x] One copy per day is kept for 14 days.
- [x] Without `DATABASE_URL`, `TOWN_FILE` works as before; with `NODE_ENV=production` the server refuses to start without `DATABASE_URL`.
- [x] Migrations are applied once, in order, and never by the app itself.

## Technical notes
- Files: `server.js` (High), new `db/`, `package.json`, `server.test.js`.
- `live.js` stays synchronous; replace only the save callback passed by `createTownServer`.
- Use `json`, not `jsonb`: `jsonb` reorders keys.
- Pattern: simap `db/migrator.js`, `db/migrate.js`.

## Test plan
- Store with a fake client (coalescing, outage, retry); integration against a real Postgres (restart, lock, history, migrations).
- Never use live town data or port 3210.

## Notes / answers from Ming
- 2026-12-29: Ming approved the migration plan and its defaults. Each ticket's own plan still needs approval.

- 2026-12-29: Plan approved (2026-12-29), with its four choices, in one PR.

## Handoff

### 2026-12-29 — claude — BLOCKED
- Agent calls: 3 (database-optimizer ×1 sonnet 86k total, software-architect ×1 opus 74k total, planner ×1 opus 91k total; in/out split not reported)
- Done: consult and plan (`plan.md`, Status: READY). No code written.
- In progress / next: Ming approves the plan and its four choices; then implement on branch `claude/great-hamilton-2squd9`.
- Gotchas: the plan's SQL has not been run; `db.test.js` must prove it. The estimate is about 850 changed lines, in one PR.

### 2026-12-29 — claude — DONE
- Agent calls: 3 (implementer ×1 98k total, reviewer ×1 68k total, security-ai-generated-code-auditor ×1 73k total; in/out split not reported)
- Done: implemented, reviewed (PASS, attempt 1), PR opened.
- In progress / next: Ming reviews and merges. Then HAP-008.
- Gotchas: two security 🟡 are open (`security-review.md`): `.gitignore` for `.env*` and dumps, and a README warning about restoring old copies.

### 2026-12-29 — claude — DONE (follow-up on the PR)
- Done: Ming asked to fix both security 🟡 before merging: `.gitignore` covers `.env*` and dumps; `README.md` gives a private dump command and warns what a restore brings back. No code changed.
- In progress / next: Ming merges.
