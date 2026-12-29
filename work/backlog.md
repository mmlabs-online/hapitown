# Backlog

States: BACKLOG → PLANNING → IN_PROGRESS → REVIEW → DONE → MERGED · plus REWORK, BLOCKED, ESCALATED.
**Row order is run order.** `/run` with no ID picks the first runnable row: every `Depends on` ticket is `MERGED`,
every `Needs Ming` item is ticked in `work/ming-todo.md`, and nobody holds a claim (S1 bugs first).
Gate `plan-approval` = the loop stops after PLAN until Ming approves (see `.claude/loop.config.md`).
This board is changed only on `main`; each ticket's `ticket.md` is the source of truth for its state.

| ID | Title | State | Priority | Size | Areas | Depends on | Gate | Attempts | Updated |
|---|---|---|---|---|---|---|---|---|---|
| HAP-003 | Store the town in the shared Postgres | MERGED | P0 | M | db, architecture, security | — | plan-approval | 0 | 2026-12-29 |
| HAP-008 | Add CI, the Docker image and safe shutdown | IN_PROGRESS | P0 | M | architecture, security | HAP-003 | plan-approval | 0 | 2026-12-29 |
| HAP-009 | Release a version from a release branch | BACKLOG | P0 | S | security | HAP-008 | plan-approval | 0 | 2026-12-29 |
| HAP-010 | Set up continuous deployment in the deployment repo | BACKLOG | P0 | M | architecture, security | HAP-008 | plan-approval | 0 | 2026-12-29 |
| HAP-004 | Verify mmlabs tokens and link accounts to residents | BACKLOG | P0 | M | api, security | HAP-003 | plan-approval | 0 | 2026-12-29 |
| HAP-005 | Add sign-in, account choice and sign-out | BACKLOG | P0 | M | ui, ux, security | HAP-004 | plan-approval | 0 | 2026-12-29 |
| HAP-006 | Add sign-up, email verification and password reset | BACKLOG | P0 | M | ui, ux, security | HAP-005 | plan-approval | 0 | 2026-12-29 |
| HAP-007 | Grant GM rights by Identity role | BACKLOG | P0 | S | security | HAP-004 | plan-approval | 0 | 2026-12-29 |
| HAP-011 | Import the old save and write the cutover guide | BACKLOG | P0 | S | db, security | HAP-003, HAP-004 | plan-approval | 0 | 2026-12-29 |
| HAP-002 | Prepare the multi-device playtest and its measurements | BACKLOG | P0 | S | security | HAP-011 | plan-approval | 0 | 2026-12-29 |
| BUG-001 | Fix the random failure in `live.test.js` | BACKLOG | P0 | XS | — | — | none | 0 | 2026-12-29 |
| HAP-012 | Guide new residents through their first 3 minutes | BACKLOG | P1 | M | ui, ux | — | none | 0 | 2026-12-29 |
| HAP-013 | Make the main windows usable on phones | BACKLOG | P1 | M | ui, ux | — | none | 0 | 2026-12-29 |
| HAP-014 | Test the main player flow in a real browser | BACKLOG | P1 | M | architecture | HAP-008 | none | 0 | 2026-12-29 |
| HAP-001 | Back up the town save automatically every day | BLOCKED | P0 | S | security | — | plan-approval | 0 | 2026-12-29 |
