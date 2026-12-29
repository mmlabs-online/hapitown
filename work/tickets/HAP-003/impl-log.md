## Attempt 1 — 2026-12-29

### Files touched
| File | Required because |
|---|---|
| `package.json`, `package-lock.json` | `pg` driver, Node 22 |
| `db/migrations/20261229000000_town.sql` | Two tables |
| `db/migrator.js`, `db/migrate.js` | Criterion 7 (simap port, CommonJS, without `findTransactionControl`) |
| `db/town-store.js` | Criteria 1-5 |
| `server.js` | File path or store, pause gate, choose the mode at start (criteria 1, 4, 6) |
| `town-store.test.js`, `db.test.js`, `server.test.js` | Planned tests |
| `.claude/loop.config.md`, `.github/risk-tiers.yml` | Prepare, checks, High path `db/**` |
| `README.md`, `TECHNICAL_SPEC.md` | Database mode, migrate, restore, what a crash loses |

### Tests added / changed
- `town-store.test.js` › coalescing, change during a write, 10 s outage, 30 s pause, lost reply
- `server.test.js` › paused store, production (existing cases unedited; only the final log line and two calls added)
- `db.test.js` › migrations, restart, second process, killed connection, takeover, history

### Checks (actual output summary)
- syntax (`*.js tools/*.js db/*.js`): exit 0
- test (57 files, run 8 in parallel): 56 passed, `live.test.js` failed once; 4 sequential runs afterwards passed. See Follow-ups.
- db (`node db.test.js`, Postgres 16): "Database: migrations, restart, lock, reconnect, takeover and daily history OK", exit 0 (about 5 s). Without `TEST_DATABASE_URL`: SKIPPED, exit 0.
- Prepare command: run as written on port 55433 (55432 was in use), `db.test.js` passed against it; that server was stopped and removed.
- Trial with a real `server.js` on a random port: unmigrated database exits 1 naming `node db/migrate.js`; migrate applies once then "up to date"; without `DATABASE_URL` it exits 2; join works; a second server exits 1 after the lock wait; after the first stops, a restart opens.

### Size and write time (step 5)
Local Postgres 16, synthetic towns:

| Town | Size | Serialize | Update median / max | First save of a day, after the 500 ms delay, max |
|---|---|---|---|---|
| 30 residents x 100 items | 192 KiB | 3.6 ms | 4.8 / 7.1 ms | 11.6 ms |
| 200 residents x 300 items | 3420 KiB | 44.0 ms | 56.0 / 60.0 ms | 115.2 ms |

All under the 300 ms stop limit.

### Divergences from the plan (none changes the four approved choices)
- Takeover: on reconnect, a row written by another process is fatal even if the lock cannot be taken. With the planned order, the old server would retry forever while the new one holds the lock.
- The 15 s query limit is a timer in the store (using the injected clock), not pg `query_timeout`, so the fake-client test covers it.
- `loop.config.md` holds the throwaway test URL (loopback, trust auth, no password).
- `server.js`: a start-up failure now prints its message only and exits 1, also in file mode (before: a stack trace).

### Out-of-plan files
None.

### Follow-ups (noticed, not done)
- `live.test.js` `testLimits` (line 357, `2 !== 1`) is flaky: seen in the parallel run and in 1 of 6 concurrent runs. `live.js` and the test are unchanged on this branch.
- SIGTERM still ends the process without `close()`, so moves and chat since the last save are lost (HAP-008).
- Not tested: Postgres 17, a full database server restart, a silently dropped network connection (TCP keepalive).

### Scope self-check
- Could the diff be smaller? No: each file is in the plan.
- Diff size: about +1040 / -21 lines without the lockfile (plan estimate 850); about 450 of them are the two new test files.
