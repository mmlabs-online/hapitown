# HAP-001: Back up the town save automatically every day

| Field | Value |
|---|---|
| State | BLOCKED |
| Priority | P0 |
| Size | S |
| Areas | security |
| Gate | plan-approval |
| Depends on | — |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | — |

## Goal
The town server keeps dated copies of its save on its own, so a damaged or lost save can be restored without rebuilding the town.

## Scope reference
- `TODO.md` P0, T-04: "Sao lưu tự động trên máy chủ. Xong khi có bản lưu theo ngày và hướng dẫn khôi phục đã thử."
- `README.md`, section on running the server: today the owner must stop the server and copy the file by hand.
- `TODO.md` Q-04 (public Internet or not) is still open and decides how far T-04 goes. This ticket covers the trusted-LAN setup only.

## Scope
- Daily copy of the save made by the running server.
- Restore guide in `README.md`, tried once end to end on test data.

## Out of scope
- Off-machine or cloud backups, encryption, a restore button in the GM window.
- Changing the save format.

## Acceptance criteria
- [ ] While the server runs, it creates one dated copy of the save per day with no manual step and no restart.
- [ ] Starting the server on a day that has no copy yet makes that day's copy; a restart on the same day keeps the existing one.
- [ ] Copies follow `TOWN_FILE`, so a trial server never writes into another town's copies.
- [ ] Copies are readable by the owner only (mode `0600`, like the save), are ignored by git and cannot be fetched over HTTP.
- [ ] A failed copy is reported in the server console and does not stop the game or damage the live save.
- [ ] `README.md` explains how to restore, and a test restores a copy and gets back the same residents, stamps, items and homes.

## Technical notes
- Files: `server.js` (High path; `createTownServer` holds the save callback and the 1-second timer), `server.test.js`, `README.md`, `TECHNICAL_SPEC.md`.
- The save holds session tokens, and so does every copy.
- `.gitignore` covers file names matching `.town*.json*`; copy names must match it or the list must be extended.
- Suggested: count days by real time (UTC+7), not town time, which a GM can speed up.
- Open for the plan: how many days to keep (not set in any scope source), and where copies live.

## Test plan
- Unit: `server.test.js` with a temporary `TOWN_FILE`: first copy, same-day restart, next day, failed write, restore.
- Manual: follow the README steps on `PORT=3211` with test data. Never use live town data or port 3210.

## Notes / answers from Ming
- 2026-12-29: on hold (D7). The shared Postgres already has nightly and off-machine backups. Resume only if the move to it is dropped.

## Handoff
