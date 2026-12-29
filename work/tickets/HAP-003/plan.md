Status: READY

# Plan — HAP-003: Store the town in the shared Postgres

## Assumptions for Ming to confirm
Approving this plan accepts these four choices. The consultants disagreed on 1 to 3.

1. **The whole town pauses while saving is down for more than 30 seconds.** Players see "Khu phố tạm dừng để lưu dữ liệu. Vui lòng thử lại sau ít giây." and the screen stays as it was. It resumes by itself, but someone who opens the page during the pause has to reload.
   - The 30 seconds count from the oldest unsaved change or from the lost connection, whichever is earlier, so a quiet town is not paused by mistake.
   - Why: in this game even a background refresh pays stamps and draws the lottery. If refreshes continued and the server then died, players would lose rewards they had already seen.
   - If the server itself dies during an outage, everything since the last save is lost: at most about 30 seconds of play.
2. **The daily copy is the town as last saved on that day.** It is made at the first save of the next day, Vietnam time. If something breaks today, Ming can go back to the end of the last day played, before that night's lottery and settlements. There is no copy on the very first day.
   - The alternative, the first save of each day, already contains the changes made at midnight.
3. **The newest 14 copies are kept, whatever their age.** With daily play this is 14 days. After a long break the old copies are still there; deleting by age would remove them as soon as the town restarts.
4. **A second server waits 30 seconds for the first to stop, then exits with an error.** This allows for replacing a container during a deploy.

## Scope summary
From `docs/migration-mmlabs.md` §3 (HAP-003):
> - Bảng `town_state`: một dòng, gồm `revision`, `state`, `saved_at`. Bảng `town_history`: một bản mỗi ngày, giữ 14 ngày.
> - Cột `state` dùng kiểu `json`, không dùng `jsonb`, để giữ nguyên thứ tự khoá như tệp cũ.
> - `persist()` chỉ đánh dấu cần ghi. Máy chủ gộp các lần ghi, mỗi lúc một lệnh ghi, luôn ghi bản mới nhất, chậm nhất 1 giây.
> - Mất kết nối: thử lại, `/readyz` báo lỗi. Quá 30 giây chưa ghi được thì tạm từ chối thao tác […]
> - Migration SQL chỉ đi tới, theo mẫu `db/migrator.js` của simap. Ứng dụng không tự chạy migration.

`work/decisions.md` D1: "Store the whole town as one JSON document in the shared Postgres, database `hapitown`".

Carried to HAP-008: running the database test in CI, the `/readyz` route, and SIGTERM handling (already criteria there).

## Acceptance criteria → verification
| # | Criterion | How the reviewer verifies it |
|---|---|---|
| 1 | With `DATABASE_URL` set, a restart gives back the same town | `db.test.js › restart` |
| 2 | A change is written within 1 second, one write in flight, newest state wins | `town-store.test.js › coalescing`, `› change during a write`; `db.test.js › restart` checks the row within 1 s |
| 3 | A second process on the same database cannot write | `db.test.js › second process`, `› takeover` |
| 4 | A 10-second outage loses no action; after 30 s actions are refused until saving works again | `town-store.test.js › 10 s outage`, `› 30 s pause`; `server.test.js › paused store`; `db.test.js › killed connection` |
| 5 | One copy per day is kept for 14 days | `db.test.js › history` |
| 6 | Without `DATABASE_URL`, `TOWN_FILE` works as before; production refuses to start without `DATABASE_URL` | Existing `server.test.js` cases pass unedited; `server.test.js › production` |
| 7 | Migrations are applied once, in order, never by the app | `db.test.js › migrations`; `server.js` and `db/town-store.js` do not import the migrator |

`db.test.js` must actually run, not skip: use the `db` check added to `loop.config.md`.

## Ming verification after merge
None. Nothing is deployed until HAP-008 to HAP-010.

## Files to create / modify
| File | Change | Required because | High path? |
|---|---|---|---|
| `package.json`, `package-lock.json` | New: private, Node `>=22 <23`, `pg` `^8.23.1` as in simap, no `"type"` (stays CommonJS) | Driver | No |
| `db/migrations/20261229000000_town.sql` | New: two tables | Schema | Yes (new `db/**`) |
| `db/migrator.js`, `db/migrate.js` | New: simap port to CommonJS | Criterion 7 | Yes (new `db/**`) |
| `db/town-store.js` | New: connection, lock, write loop, history | Criteria 1–5 | Yes (new `db/**`) |
| `server.js` | Accept a file path or a store; pause gate; choose the mode at start | Criteria 1, 4, 6 | Yes |
| `town-store.test.js` | New: fake client and clock, no database or `pg` needed | Criteria 2, 4 | No |
| `db.test.js` | New: real Postgres | Criteria 1–5, 7 | No |
| `server.test.js` | Add two cases | Criteria 4, 6 | No |
| `.claude/loop.config.md` | Prepare, checks, High path `db/**` | Ticket scope | No |
| `.github/risk-tiers.yml` | `db/**` under `high:` | Ticket scope | Yes |
| `README.md` (near line 665), `TECHNICAL_SPEC.md` (lines 12, 67, 112) | Database mode, migrate command, how to restore a daily copy, what a crash can lose | Docs match the code | No |

`live.js` and `index.html` do not change: the page already shows an `{error}` reply and keeps the current screen (`index.html:209`, `:244`).

## Data model / migration
```sql
create table town_state (
  id smallint primary key default 1 check (id = 1),
  revision bigint not null,
  writer uuid not null,            -- which server process wrote last
  state json not null,
  saved_at timestamptz not null default now()
);
create table town_history (
  day date primary key,            -- Vietnam date of saved_at
  revision bigint not null,
  state json not null,
  saved_at timestamptz not null
);
```
- `writer` is an addition to the approved column list. Without it, a save whose reply was lost looks like a second server and would stop a healthy one.
- No row is created by the migration, so HAP-011 can tell an empty database from an existing town.
- Forward-only, no downgrade.

## API contract
No new endpoint. While paused, `POST /api` answers 200 with `{ "error": "Khu phố tạm dừng để lưu dữ liệu. Vui lòng thử lại sau ít giây." }` for every action, including `poll`.

## Tests to write
| Test (file › name) | Covers |
|---|---|
| `town-store.test.js › coalescing` | Many `save()` calls give one write that starts 500 ms after the first; steady calls do not postpone it |
| `town-store.test.js › change during a write` | Never two writes in flight; one more write follows with the newest state |
| `town-store.test.js › 10 s outage` | Never paused; the first write after recovery holds every change |
| `town-store.test.js › 30 s pause` | Pauses at 30 s, resumes after a successful write; an idle connected town never pauses; a hung query is dropped and retried |
| `town-store.test.js › lost reply` | Saved but reply lost: accepted, continues without exiting |
| `server.test.js › paused store` | Every action gets the message, and neither the API nor the 1-second timer changes the state |
| `server.test.js › production` | Child process with `NODE_ENV=production` and no `DATABASE_URL` exits non-zero without listening or creating a file |
| `db.test.js › migrations` | Applied in order; second run is a no-op; an edited applied file is refused; the store refuses to open before migration |
| `db.test.js › restart` | Join and rent through `createTownServer`, row present within 1 s, reopen: same resident, packed items and key order |
| `db.test.js › second process` | Cannot open while the first holds the lock (short wait in the test); can after `close()` |
| `db.test.js › killed connection` | `pg_terminate_backend`, then saving recovers with nothing lost |
| `db.test.js › takeover` | A store that lost its lock to another writer reports fatal and leaves the row unchanged |
| `db.test.js › history` | Back-dated `saved_at` plus 14 older copies: one save adds yesterday's state and leaves the newest 14; a second save adds nothing |

`db.test.js` reads only `TEST_DATABASE_URL`, never `DATABASE_URL`. It accepts only a loopback host and refuses port 15432 (the tunnel to production). It creates a randomly named database and drops it at the end. Without the variable it prints `SKIPPED` and exits 0.

## Approach
1. **Migrations.** Port simap's `migrator.js` and `migrate.js`. Keep the file name rule, checksums, ordering, lock, one transaction per file and "database ahead of image" handling. Rename the `simap` labels. Leave out `findTransactionControl` (about 90 lines); keep the `migrating` guard, which still reports a file that ends its own transaction.
2. **Store.** `openTownStore({ url, serialize, onFatal, … })` returns `{ state, save(w), blocked(), close() }`. The client factory, clock and lock wait can be injected for tests. Load `pg` only when this mode is used.
   - **One dedicated `pg.Client`, no pool**, because the lock belongs to the connection. Order: connect, `pg_try_advisory_lock` (own key, different from the migrator's), then `update town_state set revision = revision + 1, writer = $me returning revision, state`. No row means a new town; any error means exit, never a new town. A missing table names `node db/migrate.js`.
   - **`save(w)`** keeps the reference, marks it dirty and starts a fixed 500 ms timer if none is running. The state is serialized when the write starts, and again on each retry.
   - **Write**, one statement, so the copy and the save succeed or fail together (the first ever save is a plain `insert … on conflict do nothing`):
     ```sql
     with old as (
       select revision, state, saved_at from town_state
       where id = 1 and revision = $2 and writer = $3
         and (saved_at at time zone 'Asia/Ho_Chi_Minh')::date < (now() at time zone 'Asia/Ho_Chi_Minh')::date),
     h as (
       insert into town_history (day, revision, state, saved_at)
       select (saved_at at time zone 'Asia/Ho_Chi_Minh')::date, revision, state, saved_at from old
       on conflict (day) do nothing returning day),
     p as (
       delete from town_history where exists (select 1 from h)
         and day not in (select day from town_history order by day desc limit 13))
     update town_state set revision = revision + 1, state = $1::json, saved_at = now()
     where id = 1 and revision = $2 and writer = $3 returning revision
     ```
   - **Failure:** drop the connection and retry from 250 ms up to every 5 s, without a limit. After reconnecting, take the lock and compare `revision` and `writer`: the last known revision, or the attempted one, written by us means continue. Anything else, or a write that matches no row, means another process took over: call `onFatal` and never write again.
   - **Timeouts:** connect 5 s, statement 10 s, query 15 s (then destroy the socket), TCP keepalive on both sides, so a dead connection does not hold the lock for hours.
   - **`close()`** pauses the town, writes the latest state even if not marked dirty (10 s limit), then disconnects.
   - Log only error codes, never the URL, SQL or state.
3. **Server.** `createTownServer(target, key)` stays synchronous. A string uses today's file code unchanged, with `blocked()` always false. Check `blocked()` right before `api(ask)` (`server.js:153`) and before `api.settle` in the timer (`server.js:15`). In the main block: refuse production without `DATABASE_URL`; otherwise open the store before listening when `DATABASE_URL` is set, else use the file. `onFatal` logs and exits 1.
4. **Settings.** In `loop.config.md`:
   - Prepare: `npm ci`, then a throwaway Postgres from `/usr/lib/postgresql/16/bin` (`initdb` and `pg_ctl` as user `postgres`, new temp folder, port 55432, loopback only) and `TEST_DATABASE_URL` pointing at it.
   - Checks: add `db/*.js` to `syntax`; add `db`: `test -n "$TEST_DATABASE_URL" && node db.test.js`.
   - `db/**` under High paths here and in `risk-tiers.yml`.
5. **Measure.** Record in `impl-log.md` the serialized size and write time of a synthetic town. If a save takes more than 300 ms, stop and report: the 1-second limit is at risk.

Rules that apply: no live town data and no port 3210; the repo is public, so no connection string in any file; old saves load unchanged because the document format does not change.

## Specialist input used
Adopted from both: single client with lock before load, `writer` plus revision check, fixed delay, serialize at write time, `json`, no `live.js` change, UTC+7 real date from the database clock.

| Point | Choice | Reason |
|---|---|---|
| Polls during a pause | Architect: stop them | Polls pay rewards (`live.js:4131-4211`) |
| Daily copy | Architect: previous day's last state | State before midnight changes |
| Pruning | Architect: newest 14 | Old copies survive a long break |
| Start of the 30 seconds | Database: also count from a lost connection | Closer to the criterion |
| SIGTERM in this ticket | Architect: leave to HAP-008 | Already a criterion there; nothing is deployed before it |
| Idle heartbeat | Database: rejected | The revision check already stops a stale writer |
| Separate serializer and file-store modules | Architect: rejected | `server.js` already has both; fewer files |

## Assumptions
- "A change" in criterion 2 means one that calls `persist()`. Moves and chat wait for the next save, as today.
- Local tests run on Postgres 16 and production is 17. The SQL uses nothing specific to either; HAP-008 tests on 17.
- When both `DATABASE_URL` and `TOWN_FILE` are set, the database is used.
- Hotspot: HAP-002 and HAP-004 to HAP-008 also edit `server.js`. None is in progress, so no rebase is expected now.
- The consultants did not run their SQL, and neither did this plan. `db.test.js` is the proof.

## Blocking questions
None.

## Split proposal
Estimated at about 850 changed lines without the lockfile, nearly half of it tests. That is over the 400-line guide. I recommend one PR, because the migrations have no use without the store. If Ming prefers two: (a) `package.json`, migrations and settings; (b) the store and `server.js`. This plan covers both.
