# Loop config — Hapitown

Project-specific settings for the spaceM project-kit commands (`/run`, `/ticket`, `/bug`, `/solo`, `/status`)
and the `planner` / `implementer` / `reviewer` agents. Written by `/apply-kit`, then owned by this project:
a kit upgrade never overwrites this file. Keep it short; rules themselves live in `CLAUDE.md`.

## Identity
- Ticket prefix: `HAP` (tickets `HAP-001`…; bugs `BUG-001`…).
- Ticket IDs: `HAP-NNN` for every ticket that is not a bug.
  <!-- Optional scope-item IDs: when a scope source numbers its items, tickets for those items reuse the item ID,
       e.g. "`F-xxx` from `docs/feature-list.md` (`F-xxx.n` for a split); `HAP-NNN` for everything else". -->
- Owner: Ming. Reports to Ming in Vietnamese. Ming merges every PR; agents never approve, merge or enable auto-merge.

## Selection
<!-- board: first runnable row in work/backlog.md order (row order is run order).
     priority: P0 > P1 > P2 > P3, then board order. -->
- Pick order: `board`

## Scope sources
<!-- Files the planner quotes. Order = precedence. -->
- `TECHNICAL_SPEC.md` (how the game works now; when it disagrees with the code, the code is right and the doc is fixed)
- `TODO.md` (task list and approved ideas; its `T-xx` / `Q-xx` codes are references, not ticket IDs)
- `BRAINSTORMING.md` (ideas and intended rules)
- `work/decisions.md`

## Prepare
<!-- Run by /run step 0 so checks can run (install, local DB…). "None" if nothing. -->
- `npm ci` (Node 22; the only dependency is `pg`, there is no build step).
- A throwaway Postgres 16 for `db.test.js`, loopback only, port 55432:
  `D=$(mktemp -d) && chown postgres "$D" && B=/usr/lib/postgresql/16/bin && su postgres -c "$B/initdb -D $D/data -U postgres --auth=trust && $B/pg_ctl -D $D/data -l $D/log -o '-p 55432 -c listen_addresses=127.0.0.1 -k $D' start"`
- Then `export TEST_DATABASE_URL=postgres://postgres@127.0.0.1:55432/postgres` in the shell that runs the checks.

## Checks
<!-- Every one must pass before a PASS. Omit a row that does not exist. -->
| Check | Command |
|---|---|
| syntax | `(set -e; for f in *.js tools/*.js db/*.js; do node --check "$f"; done)` |
| test | `(set -e; for f in test.js *.test.js; do node "$f"; done)` |
| db | `test -n "$TEST_DATABASE_URL" && node db.test.js` |

Bug test level: a case in the matching `*.test.js` (plain Node script); when it cannot see the bug, a one-off scripted check recorded in impl-log.

## Plan approval gate
<!-- high-paths: only tickets touching a High path (TuDoCuaTui default).
     high-paths+P1: also every P1 ticket (spaceM CLAUDE.md §8). -->
- Policy: `high-paths`

## High paths
<!-- Mirror of `high:` in .github/risk-tiers.yml. Money, secrets, prod deploy config, mail sending, DB migrations. -->
- `server.js` (HTTP entry point, GM key)
- `.github/risk-tiers.yml`
- `db/**` (migrations and the town store)
- `.github/workflows/release*`, `.github/workflows/deploy*`, `Dockerfile` (none exist yet)

`live.js` and `rules.js` are Medium on purpose (Ming, 2026-12-28): stamps are in-game money, not real money.

## Consult
<!-- Area → specialist agent (read-only, at PLAN). -->
| Area | Agent |
|---|---|
| architecture | `software-architect` |
| ui | `frontend-developer` |
| ux | `ux-architect` |
| db | `database-optimizer` |
| api | `api-platform-engineer` |

## Review triggers
<!-- Run in parallel with `reviewer`. A 🔴 finding turns PASS into REWORK. -->
| Agent | Output file | Areas | Changed paths |
|---|---|---|---|
| `security-ai-generated-code-auditor` | `security-review.md` | security | `server.js`, `live.js`, `warden.js` |

## Cost controls
<!-- Defaults shown; set `off` for projects that want the full loop on every ticket. -->
- Fast lane: `on` — Size XS/S tickets with Gate `none` skip consult; planner runs on sonnet.
- Small-diff review: `on` — diff < 100 changed lines and no High path → reviewer on sonnet.
- Max consultants: `2` per ticket (`0` = no limit).

## Model overrides
<!-- agent: model (opus | sonnet | haiku). Beats the agent file and Cost controls. Empty = kit defaults. -->
- —

## Batch
<!-- Used by /run-batch. -->
- Batch size: `5`
- Auto-merge Low: `off` — mirror of `auto_merge` in spaceM `bootstrap/projects.yaml`; only Ming changes it.
  `on` lets `/run-batch --auto-merge` squash-merge Low-tier PRs. Medium needs Ming's per-ticket "merge approved" in the
  batch approval round; High is never merged by an agent.
- Merge method: `squash`
- Parallel batches: `1` — open batches allowed at the same time in this project; only Ming raises it. `2` or more: each
  batch works in its own checkout, `.claude/worktrees/batch-<id>`, in its own session. Raise it only when two checkouts can
  run **Prepare** and **Checks** at the same time (no shared local database, fixed port or file outside the checkout),
  nothing they need lives in an untracked file (a new checkout has no `.env*`; agents never copy one), and the test, lint
  and type-check tools ignore `.claude/worktrees/`.
- Migration paths: `**/migrations/**` — comma-separated globs. Two open batches never build migrations at the same time.
- High PR cap: `5` — while this many High ticket PRs of this project wait for Ming, no new ticket starts (`0` = no cap).

## /solo limits
<!-- Besides ~50 lines / 3 files / High paths, /solo must stop for: -->
- Secrets, auth, data layer contracts. Save-file format (`w` in `live.js`), GM permissions, `R.defaults` prices and odds.

## Domain focus
<!-- Edge cases the planner and reviewer must cover. -->
- Old saves: a new field needs a default on load (`w.x ||= ...`); never remove entries from `users` or `lots` (`id` = position).
- Two clocks: `Date.now()` (real) vs `gameTime(t)` (town), all in UTC+7; pick one explicitly.
- `settle()` must give the same result on time or late (restart across midnight or month end) and pay rewards once.
- Stamps are safe integers; the server rejects stale prices and versions.
- Action order in `action()` decides who may call it (`TECHNICAL_SPEC.md` §3).
- A new browser JS file or image must be in `index.html` and/or the allowlist in `server.js` (High path); a new `assets/retro` sheet also in `.gitignore`.
- Vietnamese diacritics; both solo mode (`index.html`) and server mode.

## Guardrails
<!-- Commands and actions agents must never run in this project. -->
- Never read `.env*` values; never touch hosting or production dashboards.
- Never read, edit, commit or delete live town data (`.town*.json*`); tests and trial runs use their own `TOWN_FILE`.
- Never restart or stop the live server on port 3210; run trials on `PORT=3211`.
- Never commit original art packs (`assets/kho/`) or a private GM key. The repo is public: check a pack's licence before publishing a sheet.
- `main` is the live copy: code reaches it only through a PR that Ming merges. Board and run-log commits by `/run` are the only direct commits.
- Run the loop in a clone that can check out `main` (e.g. spaceM `projects/hapitown`), not in the live `cookie-town` folder.
