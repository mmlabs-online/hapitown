# HAP-011: Import the old save and write the cutover guide

| Field | Value |
|---|---|
| State | BACKLOG |
| Priority | P0 |
| Size | S |
| Areas | db, security |
| Gate | plan-approval |
| Depends on | HAP-003, HAP-004 |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | — |

## Goal
Current residents keep their characters, stamps and homes when the town moves.

## Scope reference
- `docs/migration-mmlabs.md` §3 (HAP-011), §6.
- `work/decisions.md` D1–D6.

## Scope
- A one-time import command included in the image.
- A step-by-step cutover guide in `docs/`.

## Out of scope
- Running the cutover (M-6). Agents never touch live town data.

## Acceptance criteria
- [ ] The command loads a `.town.live.json` file into an empty database and refuses when a town already exists.
- [ ] It compares residents, total stamps and homes before and after, and saves nothing if they differ.
- [ ] It prints no session token, recovery code or personal data.
- [ ] After import, a player can claim an old resident with a recovery code.
- [ ] The guide covers stopping the old server, clearing the empty town from Milestone A, import, checks, opening the hostname and going back.

## Technical notes
- Files: new import script, `Dockerfile` (High), `docs/`.
- Postgres is reachable only on the Docker `db` network, so the command runs in a one-shot container.

## Test plan
- Made-up save through import, restart and claim against a real Postgres; follow the guide once with made-up data.
- Never use live town data or port 3210.

## Notes / answers from Ming
- 2026-12-29: Ming approved the migration plan and its defaults. Each ticket's own plan still needs approval.

## Handoff
