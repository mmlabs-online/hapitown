# HAP-002: Prepare the multi-device playtest and its measurements

| Field | Value |
|---|---|
| State | BACKLOG |
| Priority | P0 |
| Size | S |
| Areas | security |
| Gate | plan-approval |
| Depends on | HAP-011 |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | — |

## Goal
Give Ming a ready way to run a 30-minute session with at least 5 people on real devices and to record errors, latency and response size.

## Scope reference
- `TODO.md` P0, T-02: "Thử với nhiều máy thật. Xong khi ít nhất 5 người chơi cùng 30 phút và ghi lại lỗi, độ trễ, dung lượng phản hồi."
- `TECHNICAL_SPEC.md` §11: load with many real connections has not been measured.
- `TODO.md` T-17 (smaller sync payloads) waits for these numbers.

## Scope
- Measurement of `/api` latency, response size and errors during a session.
- A short session guide and a results sheet in `playtest/`.

## Out of scope
- The session itself: `M-1` in `work/ming-todo.md`. **T-02 is complete only after M-1, not when this ticket merges.**
- Reducing payload size (T-17), fixing problems found in the session (use `/bug`), phone layout work (T-09).

## Acceptance criteria
- [ ] Measurement is off by default and is switched on when starting the server.
- [ ] When on, a session yields the number of requests, the number of errors, and typical and worst latency and response size as sent.
- [ ] The output contains no session tokens, GM key, chat text or resident names.
- [ ] With measurement off, `/api` answers are unchanged.
- [ ] A Vietnamese guide in `playtest/` covers opening `hapitown.mmlabs.online`, signing in, what to try in 30 minutes, and collecting the numbers.
- [ ] A results sheet in `playtest/` has places for devices, errors, latency and response size.

## Technical notes
- Files: likely `server.js` (High path), `server.test.js`, `playtest/`.
- Open for the plan: server-side timing misses network delay. Say which latency is measured and how delay seen by players is recorded.
- `playtest/run/` is ignored by git; raw output can go there.

## Test plan
- Unit: `server.test.js` with measurement on and off, checking totals and that no private data appears.
- Manual: short trial on `PORT=3211` with several browser tabs and a separate `TOWN_FILE`.

## Notes / answers from Ming
- 2026-12-29: the session runs on the deployed version, after Milestone B (`docs/migration-mmlabs.md` §3), so the numbers include Cloudflare and Postgres.

## Handoff
