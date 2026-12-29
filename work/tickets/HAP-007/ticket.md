# HAP-007: Grant GM rights by Identity role

| Field | Value |
|---|---|
| State | BACKLOG |
| Priority | P0 |
| Size | S |
| Areas | security |
| Gate | plan-approval |
| Depends on | HAP-004 |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | — |

## Goal
GM rights belong to named accounts instead of anyone who knows a shared key.

## Scope reference
- `docs/migration-mmlabs.md` §3 (HAP-007).
- `work/decisions.md` D1–D6.

## Scope
- Role `hapitown:gm` replaces the GM key in shared mode.

## Out of scope
- Changing what a GM can do; several GM levels.

## Acceptance criteria
- [ ] In shared mode every GM action requires the role; without it the action is refused and nothing changes.
- [ ] No GM key works in shared mode, including `GM9999`.
- [ ] GM actions require a token issued in the last 15 minutes; the browser renews it without asking the player.
- [ ] Solo mode and `TOWN_FILE` development mode keep today's GM access.

## Technical notes
- Files: `server.js` (High), `live.js` (`gmLogin`, `admins`), `ui.js`, `GM_NOTES.md`.
- Tokens last up to 12 hours in production, which is why the age limit exists.
- Ming creates and assigns the role (M-5).

## Test plan
- Role present, missing and stale through the HTTP handler; existing GM tests keep passing.
- Never use live town data or port 3210.

## Notes / answers from Ming
- 2026-12-29: Ming approved the migration plan and its defaults. Each ticket's own plan still needs approval.

## Handoff
