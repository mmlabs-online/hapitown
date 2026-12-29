## HAP-003 database consult (read-only, nothing changed or run)

Paths are under `/home/user/hapitown` unless stated. SQL and pg driver behaviour below come from my knowledge and were not run against a database.

### Findings
- **Save hook:** `persist()` calls `save(w)` synchronously with the live object (`live.js:174-181`). The only writer today is an atomic tmp+rename with `items` packed (`server.js:9-12`), and `live.js:137` unpacks on load. The DB serializer must pack the same way.
- **Boot is synchronous:** `createTownServer` reads the file and builds the town inline (`server.js:6-8`). `live()` may call `persist()` during construction (`live.js:4515`), so the store must be ready first.
- **Missing state creates a new town:** `state || {...}` (`live.js:95`). A failed load must never become `null`.
- **Almost every request mutates:** `api()` runs `settle()` and updates `seen` and pay before the action (`live.js:4131-4202`). `poll` can earn stamps and persist (`live.js:4195-4211`).
- **Some changes never persist on their own:** `chat` is excluded (`live.js:4210`), so a final flush at shutdown must write even if not dirty.
- **No signal handling** exists in `server.js:168-185`.
- **Checks would miss `db/`:** the syntax and test loops cover only root and `tools/` (`.claude/loop.config.md:34-35`).
- **High paths lack `db/**`:** `.claude/loop.config.md:44-48`, `.github/risk-tiers.yml:7-15`.
- **Simap migrator:** session advisory lock `7410512013`, one transaction per file, checksums, tolerates a database ahead of the image (`/home/user/mmlabs-online/simap/db/migrator.js:9`, `:229-285`, `:251-254`). It is ESM (`:4-7`); Hapitown is CommonJS.
- **Postgres:** shared PG17, direct on the `db` network, no TLS, one role and database per app (`/home/user/deployment/README.md:53-66`, `:126-131`). `db.mmlabs.online` tunnels to it on local port 15432 (`:144-147`).

### Recommendations

**Schema** (`db/migrations/<14 digits>_town.sql`; criteria 1, 5)
```sql
create table town_state (
  id smallint primary key default 1 check (id = 1),
  revision bigint not null,
  writer uuid not null,          -- per-boot id, for fencing
  state json not null,
  saved_at timestamptz not null default now()
);
create table town_history (
  day date primary key,
  revision bigint not null,
  state json not null,
  saved_at timestamptz not null
);
```
- No other indexes are needed.
- `writer` is an addition to the columns listed in `docs/migration-mmlabs.md:62`.
- Keep `json`. It preserves key order, and unlike `jsonb` it tolerates escapes such as lone surrogates from truncated emoji.
- Pass the state as a string. `bigint` comes back from `pg` as a string.

**Migrations** (criterion 7)
- Port simap `migrator.js` and `migrate.js`, either as `.mjs` or converted to CommonJS. Keep the checksum, ordering, transaction-control and ahead-of-image rules. Change `application_name` and the `simap.migrating` setting.
- The app only reads and writes. A missing table (`42P01`) means exit with "run migrations".
- Forward-only per the plan. Each migration must work with the previous app version, which is still running during deploy (`docs/migration-mmlabs.md:111-112`, `:144`).

**Lock and fencing** (criterion 3)
- Use **one dedicated `pg.Client`, no pool**, for the lock, load, writes and heartbeat. A write can then only run in the session that holds the lock.
- Take `pg_try_advisory_lock(<constant, not the migrator's>)`. Retry for about 30-60 s, then exit non-zero. Do not listen before the lock is held and the state is loaded.
- After the lock, claim the row: `update town_state set revision = revision+1, writer = $boot returning revision, state`. If there is no row, build the town and insert revision 1 immediately.
- Every write is compare-and-set on `revision`.
- **Lost lock:** handle `error`/`end`, and run a `select 1` heartbeat every ~5 s while idle. On a client-side query timeout, destroy the socket, because the timeout alone leaves the connection busy.
- **Reconnect:** lock again, then read `revision, writer`.
  - `writer = me` and revision is the last acknowledged one, or that plus 1 (commit succeeded, ack lost): adopt it and continue.
  - Anything else: another process took over. **Exit without writing** and let the restart reload.
- The lock alone does not stop a stale writer that reconnects after a second process has come and gone. The claim plus compare-and-set does.

**Write and retry** (criteria 2, 4)
- `save()` only does `dirtySeq++` and schedules a flush.
- Use a fixed delay of about 250-500 ms from the first dirty mark, not a debounce that resets, so steady traffic cannot starve the write.
- One write in flight. Capture `seq` and serialize at send time. A retry serializes again, never reusing the old buffer. If `dirtySeq > savedSeq` afterwards, flush again.
- Back off 250 ms up to 5 s, forever.
- One atomic statement:
```sql
with u as (
  update town_state set revision = revision+1, state = $1, saved_at = now()
  where id = 1 and revision = $2 and writer = $3
  returning revision, state, saved_at),
h as (
  insert into town_history (day, revision, state, saved_at)
  select (saved_at at time zone 'Asia/Ho_Chi_Minh')::date, revision, state, saved_at from u
  on conflict (day) do nothing returning day),
p as (
  delete from town_history
  where exists (select 1 from h)
    and day < (now() at time zone 'Asia/Ho_Chi_Minh')::date - 13)
select revision from u;
```
- Zero rows returned means fenced: re-read and apply the reconnect rule.
- **30 s rule:** measure with `performance.now()` from the earlier of "oldest unsaved change" and "connection lost". "Time since last successful write" would refuse the first action in a quiet town.
- Refuse in `server.js` **before** calling `api(ask)` (`server.js:153`), since `api` mutates before it dispatches. Allow only `poll`.
- **Shutdown (criterion 1):** on SIGTERM/SIGINT stop accepting, flush unconditionally with a ~10 s deadline, then end the client (which releases the lock). Without this a normal restart can lose changes. Do it in this ticket even though `docs/migration-mmlabs.md:126` also lists it under HAP-008.

**History and retention** (criterion 5)
- Use **real time from the DB clock, UTC+7**. Never `gameTime`, because the GM can speed it up.
- The row for a day is its first successful save. This avoids writing the whole document twice on every save.
- A day with no writes has no row. Pruning runs only when a new day's row is inserted.

**Connection settings**
- `DATABASE_URL` as given, no TLS.
- `application_name: 'hapitown'`, `connectionTimeoutMillis: 5000`, `statement_timeout: 10000`, `query_timeout: 15000`, `lock_timeout: 5000`, `keepAlive: true`, `keepAliveInitialDelayMillis: 10000`.
- On the session: `set tcp_keepalives_idle = 10; set tcp_keepalives_interval = 5; set tcp_keepalives_count = 3`. This lets the server drop a dead session, and its lock, in about 25 s.
- Never log the URL or whole error objects, only the code (`migrator.js:3`).

**Boot and config** (criterion 6)
- Keep `createTownServer(file, key)` working for `server.test.js:37,165`, with an optional store `{initial, save}`. Do the async lock and load in the `require.main` block.
- The `NODE_ENV=production` check goes there too.
- Put the store in `db/` so it falls under the new High path.
- Add `db/**` to both High lists, and `db/` to the syntax check.

**Testing against real Postgres**
- Fake client and injected clock: coalescing, one in flight, newest wins, 10 s outage, 30 s refusal, ack lost after commit.
- Root `db.test.js` (so the test loop finds it) against a throwaway `postgres:17`: tmpfs, random 127.0.0.1 port, patterned on `simap/scripts/ci-postgres.sh:34-69`.
- Read `TEST_DATABASE_URL`, never `DATABASE_URL`. Reject port 15432 (see `simap/db/target.js:27-48`). Skip when unset, but fail when CI marks it required.
- Cases: migrate twice; checksum mismatch; restart round-trip including key order and packed items; second process refused; `pg_terminate_backend` then recovery; stale revision exits without writing; seeded old history rows are pruned.
- For a half-open connection, a small TCP proxy inside the test that can stall traffic.

### Risks
- **Write volume:** every flush rewrites the whole document (TOAST and WAL), up to 2-4 times a second with the delay above. Record the serialized size and write time on a synthetic town. A 1 MB document at 1 write/s is about 86 GB of churn a day. If it is large, lengthen the delay to about 700 ms, keeping commit within 1 s.
- `JSON.stringify` of the whole town blocks the event loop on each flush.
- A hard crash loses up to about 1 s of changes. A takeover or exit during an outage loses everything unsaved.
- During an outage, `settle()` and `poll` still change memory even with actions refused, so "nothing is lost" holds only if the process survives.
- Restoring from history or a dump while the app is running trips the fence, or gets overwritten if `revision` and `writer` match. Stop the app before restoring.

### Open questions
1. `docs/migration-mmlabs.md:67` says real-Postgres tests run in CI, but CI arrives with HAP-008 (`:122`). Should HAP-003 ship only the local test? I suggest yes, with the CI criterion carried to HAP-008.
2. `/readyz` appears under HAP-003 (`docs/migration-mmlabs.md:65`) and HAP-008 (`:126`), and the ticket's acceptance criteria omit it. I suggest exposing store health now and adding the endpoint in HAP-008.
3. While saving is down, should `move` also be refused? It can wear out a ride (`live.js:3357-3365`). My default is yes, allowing only `poll`.
4. Is "first save of the day" acceptable as the daily copy, rather than the last?
5. The 30 s rule and lock retry window are fine as defaults. Does the deploy's `/readyz` timeout (HAP-010) allow up to 60 s of lock waiting?

Relevant files:
- `/home/user/hapitown/server.js`
- `/home/user/hapitown/live.js`
- `/home/user/hapitown/work/tickets/HAP-003/ticket.md`
- `/home/user/hapitown/docs/migration-mmlabs.md`
- `/home/user/mmlabs-online/simap/db/migrator.js`
