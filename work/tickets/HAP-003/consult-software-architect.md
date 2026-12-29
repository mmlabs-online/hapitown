# HAP-003 architecture consult

I read the code and docs and ran nothing. Postgres and `pg` behaviour below is from general knowledge; the integration tests must confirm it. I did not check simap's migrator.

## Findings

**F1. The state passed to `save` is live, mutable and always the same object.**
- `live.js:95` sets `const w = state || {...}`, and `live.js:180` calls `save(w)`. `w` is never reassigned.
- A store can keep the reference, but the reference is not a snapshot.

**F2. `persist()` can fire in the middle of an action.**
- Examples: `live.js:3365` (vehicle wear, inside a move), `3483` (then throws), `4206` and `4211`, then `4227` after a further award.
- `live.js` has no async code or timers, so a later event-loop turn never sees a half-finished action. Deferred serialization is therefore more consistent than today's synchronous write.

**F3. Not every mutation calls `persist()`.**
- `move`, `poll`, `chat`, `beginTask` and `cancelTask` normally skip it (`live.js:4210`). They still change `seen`, `progress`, positions and chat (`4190-4202`). The radio skips it too (`2592-2596`).
- That data reaches storage only with the next `persist()`. This is existing behaviour, so AC2 should be read as "a change that calls `persist()`".

**F4. `persist()` can run inside the factory.**
- `live.js:4515` runs before `createTownServer` has its `api`. The store must be loaded, locked and able to accept `save` before `live()` is called.

**F5. Every request mutates state before the action is known.**
- `api()` calls `settle()` first (`live.js:4132`), then pays online stamps even on a poll (`4184-4198`).
- `settle()` also draws random results and pays prizes (`2670`, `2741-2749`). If it runs while saving is down and the process dies, players will have seen lottery results that are then drawn again.
- Pausing `settle()` is safe by design. It catches up day by day (`2641-2710`; `TECHNICAL_SPEC.md:126`).

**F6. File-mode save errors are synchronous.**
- In a request they become an API error after memory has already changed (`server.js:153-160`). In the timer (`server.js:15`) they are uncaught.
- "Works as before" means leaving this alone.

**F7. Packing belongs to `server.js`, not `live.js`.**
- Items are packed on save (`server.js:10`) and unpacked on load (`live.js:137`). Both stores must share one serializer.

**F8. Tests rely on synchronous creation and an immediate file write.**
- `server.test.js:37` and `165` call `create(file, key)` and use the result at once. Line 164 emits `close` and reopens the file with no wait.

**F9. The client already copes with a refusal.**
- Errors are HTTP 200 with `{error}`. `index.html:209` and `244` show the message and keep the current state. Only `join` and `banned` have special handling (`206-208`). No client change is needed.

**F10. `json` is needed for more than key order.**
- `clean()` cuts by UTF-16 unit (`live.js:31`), so it can split an emoji and leave a lone surrogate. `jsonb` rejects that escape, and also `\u0000`; `json` checks syntax only.
- Do not run SQL operators such as `->>` on the user text.

## Recommendations

**R1. Use a small store interface, with async work only at the edges (AC1, AC6).**
```
store = { state, save(w), blocked(), status(), close() }
```
- `save` is synchronous. In Postgres mode it only marks the state dirty and never throws.
- `createTownServer(target, key)` stays synchronous. A string target becomes `fileStore(target)`; an object is an already opened store. Existing tests need no edits.
- In `require.main`: check the environment, `await openPgStore()`, then `createTownServer(store, key)`, then `listen`.

| Option | Gain | Cost |
|---|---|---|
| **String or store (recommended)** | Tests and file mode unchanged | One type check |
| Make the factory async | One uniform path | Breaks `server.test.js`, and async spreads |
| Listen first, load later | Early health endpoint | Needs a "no town yet" state in every handler |

**R2. Module boundaries.**

| File | Owns |
|---|---|
| `server.js` | HTTP, the gate, mode selection |
| `db/file-store.js` | Today's tmp-and-rename write, unchanged |
| `db/pg-store.js` | Connection, lock, write loop, history |
| `db/serialize.js` | `JSON.stringify` plus item packing |
| `db/migrator.js`, `db/migrate.js`, `db/migrations/*.sql` | Schema; never imported by `server.js` |

- Load `pg` only in Postgres mode, so file mode and the existing tests run without an install.
- `pg-store.js` takes an injected client factory and clock, for the fake-client tests.
- Leave `live.js` untouched. It also runs in the browser.

**R3. Serialize when a write starts, not in `save()` (AC2).**
- `save(w)` keeps the reference, increments `dirtySeq` and schedules a write if none is pending.
- Use a fixed delay of about 250 ms from the first unsaved change. A debounce that resets could starve under constant activity.
- The write callback serializes, records `dirtySeq`, then awaits the query. Changes made in flight trigger one more write.
- After a failure, serialize again so the newest state wins.

**R4. Use one dedicated client for the lock, load and writes (AC3).**
- Session advisory locks belong to a connection, so a pool would break the guarantee.
- Startup order: connect, `pg_try_advisory_lock`, then read the state. Reading before locking can load stale data.
- Fence each write: `UPDATE ... WHERE revision = $expected`. Add a `writer` UUID column, new per process.
- After a reconnect, take the lock again, then read `revision` and `writer`:

| Database shows | Meaning | Action |
|---|---|---|
| Expected revision | Last write did not land | Continue |
| Attempted revision, our `writer` | It landed but the reply was lost | Accept it and continue |
| Anything else | Another process wrote | Block permanently, log, exit non-zero |

- Without `writer`, a lost commit reply looks like a second writer and would stop a healthy server.
- Set connect and query timeouts plus keepalive. A hung socket raises no error, so on timeout destroy the client and reconnect.

**R5. Measure the 30 seconds from the oldest unsaved change (AC4).**
- "Time since the last write" would wrongly block an idle town.
- When a write starts, set `nextUnsavedSince = null`; `save()` in flight sets it if empty. On success, `unsavedSince = nextUnsavedSince`. On failure, keep the older value.
- `blocked()` is true when `unsavedSince` is over 30 seconds old, or after a permanent fence.

**R6. Put one gate in front of `api()` and the timer (AC4).**
- When blocked, do not call `api(ask)` at all, polls included. Return `{error: 'Khu phố tạm dừng vì chưa lưu được dữ liệu. Vui lòng chờ một chút.'}`.
- Change the timer to `if (!store.blocked()) api.settle()`.
- The retry loop must not depend on `settle()` or requests, or the town never unblocks.
- Trade-off: players see a frozen town rather than a live view. Allowing polls would need a read-only path in `live.js`, because polls pay stamps and settle auctions.
- For file mode, `blocked()` always returns false.

**R7. History (AC5).**
- When the UTC+7 real date changes, copy the current `town_state` row into `town_history` in the same transaction, before the update, with `ON CONFLICT (day) DO NOTHING`. This avoids sending the document twice.
- Use the real date, not `w.date`, which can run fast (`live.js:140-148`).
- Prune to the newest 14 rows. Pruning by age could empty the history after a long stop.

**R8. Startup rules (AC6, AC7).**
- `NODE_ENV=production` without `DATABASE_URL`: exit before opening anything.
- `DATABASE_URL` set: use Postgres and log the mode, never the URL.
- Missing required migrations: exit and name the migrate command. Accept newer unknown ones, because rollback changes only the image (`docs/migration-mmlabs.md:144`).
- Do not seed a `town_state` row in a migration. HAP-011 must be able to tell an empty database from an existing town.

**R9. Leave these seams, but build nothing more.**
- *HAP-008:* `status()` returns `{ locked, unsavedSince, lastSavedAt, fenced }` for `/readyz`. `close()` stops the loop, writes the latest state even if not dirty (F3), unlocks and disconnects. The AC1 test needs `close()` now; SIGTERM and the routes wait. Shutdown can later reuse the R6 gate.
- *HAP-004:* the token check will be awaited in the `end` handler (`server.js:151`). Keep "gate, `api()`, build reply" as one synchronous function, so the await goes before it and the gate is checked after it.

**R10. Project settings.**
- The syntax check covers only `*.js tools/*.js` (`loop.config.md:34`); add `db/*.js`.
- The test check runs only root `*.test.js` (line 35), so put store tests in the root or extend it.
- Add `db/**` to High paths in both files, as the ticket says.

**Minimum tests**
- Change during an in-flight write.
- 10-second outage, then recovery.
- Block at 30 seconds and automatic unblock.
- No `settle()` while blocked.
- Commit with a lost reply.
- Second process refused.
- Killed connection followed by re-lock.
- Idle town never blocks.

## Risks

| Risk | Mitigation |
|---|---|
| A transaction-mode pooler (such as PgBouncer) breaks session locks | Connect directly; the revision fence is the second guard |
| After a network drop, the old session may hold the lock for a while | Retry with a time limit; tune server-side keepalive |
| Rewriting the whole document up to several times a second adds WAL and dead rows to the shared Postgres | Measure document size and write rate on synthetic data; raise the delay if needed, within 1 second |
| A crash loses changes since the last write: about 1 second normally, up to about 30 in an outage | Accepted by the plan; state it in `TECHNICAL_SPEC.md` |
| Serialization still blocks the event loop | Fewer runs than today, since writes are merged |

## Open questions

1. **Ming:** is it acceptable that polls also stop after 30 seconds, so the town looks paused? I recommend yes (R6).
2. **Ming or planner:** if the lock is held at startup, wait or exit? I recommend retrying for about 30 seconds, then exiting non-zero, to cover container replacement.
3. **Deployment:** does the `db` network reach Postgres directly or through a pooler? This decides whether R4 works as written.
4. **Database consultant:** what are the expected document size and acceptable WAL volume on the shared server?
