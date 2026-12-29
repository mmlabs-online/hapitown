## Attempt 1 — 2026-12-29
Verdict: PASS

### Checks (run by reviewer)
- syntax: exit 0
- test: 57 of 57 files exit 0 (run 6 in parallel, not in sequence), including `live.test.js`
- db: "Database: migrations, restart, lock, reconnect, takeover and daily history OK", exit 0, not skipped; test databases removed afterwards
- Extra trial: the real `server.js` over HTTP against the reviewer's own Postgres 16, stopped with `pg_ctl -m immediate` and started again. Results are quoted below as "trial".

### Acceptance criteria
- [x] With `DATABASE_URL` set, a restart gives back the same town — evidence: `db.test.js › restart`; trial: all 6 residents were in the database after `SIGKILL`, and the server opened again
- [x] A change is written within 1 second, one write in flight, newest state wins — evidence: `town-store.test.js › coalescing`, `› change during a write`; `db.test.js › restart` (row present within 1 s)
- [x] A second process on the same database cannot write — evidence: `db.test.js › second process`, `› takeover`
- [x] A 10-second outage loses no action; after 30 s actions are refused until saving works — evidence: `town-store.test.js › 10 s outage`, `› 30 s pause`; `server.test.js › paused store`; trial: both joins made during a 10 s outage were saved; at 31.5 s a join got the pause message; after recovery joins worked and the join made at 26 s was saved. A database process frozen for 12 s also lost nothing
- [x] One copy per day is kept for 14 days — evidence: `db.test.js › history` (newest 14 copies, approved choice 3)
- [x] Without `DATABASE_URL`, `TOWN_FILE` works as before; production refuses to start — evidence: existing `server.test.js` cases unedited and passing; `› production`
- [x] Migrations applied once, in order, never by the app — evidence: `db.test.js › migrations`; no migrator import in `server.js` or `db/town-store.js`

Scope: every changed code, settings and doc file is in the plan. The other files are the ticket's own records and `work/ming-todo.md`. The four divergences in impl-log.md are acceptable and keep the four approved choices.

Ming verification after merge: none.

### Issues
None.

### Rules (CLAUDE.md)
No violations found. No secrets in the diff; the only connection string is the loopback test URL without a password. With a password in a refused, missing-database or malformed URL, neither `server.js` nor `db/migrate.js` printed it.

### Blockers from review agents
Left to the orchestrator: `security-review.md` was being written by another agent and was not read here.

### Nits (do not block)
- `db/town-store.js:133`: if `serialize` throws because of a code bug, the store drops a healthy connection and logs only `TypeError`, which looks like a database fault.

### Follow-ups (out of scope)
- HAP-008: the server must reach Postgres directly. A transaction-mode pooler would break the session lock (raised in `consult-software-architect.md`).
- HAP-008: SIGTERM should call `close()`; run `db.test.js` in CI on Postgres 17.
- `live.test.js` `testLimits` is reported as flaky in impl-log.md. It passed in the one run here; `live.js` and the test are unchanged on this branch.
