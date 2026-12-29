# HAP-008 consult: software architect

This was a static read. I ran nothing: no tests, no Docker. Items marked (verify) need a run.

## Findings

**Shutdown**
- **F1. There is no signal handler** (`server.js:175-205`). As PID 1 in a container, Node without a handler ignores SIGTERM. Docker would wait the full 30 s and then SIGKILL, losing moves and chat since the last save.
- **F2. `close()` already does most of the work** (`db/town-store.js:208-239`).
  - It sets `closing`, so `blocked()` is true at once (`:255`). API actions and the settle timer then stop (`server.js:21,159`).
  - It always writes the latest town, then ends the connection, which releases the lock.
  - It is idempotent (`:258`) and bounded: 10 s for the flush plus 1 s for the disconnect, about 11 s.
  - It returns `false` if the save failed.
- **F3. Actions run synchronously** (`server.js:157-165`), so a signal never lands in the middle of one. Actions already acknowledged are in memory and get flushed. A request whose body ends after the signal gets the PAUSED reply.
- **F4. `server.close()` is not enough on its own.** Node 22 closes idle keep-alive sockets. A socket that is busy at that moment can stay open and be reused by the 750 ms poll, and a song stream (`server.js:60`) can last minutes.
- **F5. File mode has no `close()`** (`server.js:8-15`), so moves and chat are lost there too.
  - **Trap:** the listen-error handler calls `target.close?.()` (`server.js:194`). If the file store gains a `close()` that writes, a second server started on a busy port would overwrite the running town's file with its stale copy.

**Health and start-up**
- **F6. The store exposes only `state`, `save`, `blocked` and `close`.** `!blocked()` is too weak for `/readyz`, because it stays false for the first 30 s of an outage (`town-store.js:253-256`). `lostAt === null` is also too weak: if reconnecting works but writes fail, it is cleared on each reconnect (`:126`). `retries` returns to 0 only after a full successful round (`:152-155`).
- **F7. The server listens only after the lock is held** (`server.js:179-196`). Until then connections are refused.
  - The lock wait is up to 30 s, plus up to 5 s to connect. After that the process exits 1.
  - simap's health check (`compose.yml:53-56`: start 20 s, interval 10 s, 3 retries) turns unhealthy at roughly 50 s. That fits, but narrowly.
  - In a normal replacement the old container stops first, so the wait is near zero.
- **F8. The default host is `127.0.0.1`** (`server.js:196`). Without `HOST=0.0.0.0` in the image, a health check inside the container passes while cloudflared cannot connect. simap's probe uses `docker exec` (`check-image.sh:98-100`), so copying it would miss this.
- **F9. Without `DATABASE_URL` the production image exits 1** (`server.js:177`). simap's smoke test without a database (`check-image.sh:103-116`) therefore cannot be copied. Hapitown's smoke test always needs Postgres, including in HAP-009's release.

**Image contents**
- **F10. `trivia.js` is needed at boot** (`live.js:10`) but is not in `index.html` or the server allowlist. An image built from the page's script list would crash. `db/town-store.js` is loaded only when `DATABASE_URL` is set (`server.js:180`), so its absence shows only with a database.
- **F11. A build from a working folder is riskier than one from CI.** Original sheets sit in `assets/retro/` and are only gitignored (`.gitignore:12-15`). `.town*.json*` is also local.
- **F12. Some sheet names are built at run time** (`fair.js:6`, `yard.js:185`, `ui.js:6575`, `neighborhood.js:17`). Searching for literal names cannot prove the image is complete.
- **F13. `node_modules` contains third-party test files** (e.g. `split2/test.js`, `pg-protocol/dist/*.test.js`). The "no tests" check must exclude that folder, as simap's does.

**Tests**
- **F14. `testLimits` is flaky because of a random key drop, not concurrency.**
  - Line 336 sets `flowerGame`, `miniThread` and `miniScissors` to 0, but not `keyGame`, which defaults to 10% (`rules.js:871`).
  - A winning `attempt` calls `wonFlower`, which always also calls `wonKey(u, w.cfg.keyGame)` (`live.js:1473,3678`). With `stuffLimit: 1` the key goes to `pending` (`live.js:1479-1482`), giving `2 !== 1`.
  - The expected failure rate is about 10% per run, consistent with the reports in HAP-003 `impl-log.md:22,47`.
- **F15. `db.test.js` exits 0 when `TEST_DATABASE_URL` is missing** (`:10-13`), so a misconfigured CI job would be green. It accepts only loopback hosts (`:15`); a GitHub service container with a mapped port satisfies that.

## Recommendations

**R1. Shutdown sequence** (criterion 5)
1. Install the SIGTERM and SIGINT handlers at the top of `main()`, before the store opens. A signal while waiting for the lock exits at once; there is nothing to save.
2. Once running, on the first signal:
   - Set a draining flag that adds `Connection: close` to responses.
   - Call `server.close()` and `store.close()` in parallel.
   - After 2 s, call `server.closeAllConnections()`.
3. When both finish, call `process.exit(saved ? 0 : 1)`.
4. Add a 20 s hard timer that exits 1. Expected worst case is about 11 s, against the 30 s grace period.
5. Ignore repeated signals, because the wait is already bounded. The alternative, a second Ctrl+C that forces exit, is handier in development but can drop the last save.
6. For file mode, write the latest state only on the signal path after a successful listen, never from the listen-error handler (F5).
7. Use exec form, `CMD ["node","server.js"]`, not `npm start`.

**R2. Health routes** (criterion 4)
- Add `ready()` to the store: `client && !retries && !dead && !closing`, and the oldest unsaved change is under about 10 s old. The age limit catches a write that hangs.
- `/healthz` returns 200 whenever the process answers. `/readyz` returns 200 or 503. Both have a fixed short body with no revision, error code or host.
- Do not query the database per request: the route will be public, and the store already tracks real saves. The cost is that a silently dead connection in a quiet town shows only after TCP keepalive (about 60 s).
- File mode: `/healthz` is the same. `/readyz` is 200 unless the last write threw. There is no lock to report, and production cannot use this mode.
- Update the stub store at `server.test.js:190`.

**R3. Start-up window: keep listening only after the lock**

| Option | Gain | Cost |
|---|---|---|
| A. Listen after the lock (now) | No half-started state; refused means not ready | `/healthz` is silent for up to 35 s |
| B. Listen first, 503 until ready | `/healthz` answers at once | Restructures `server.js` (High path); every route needs a guard |

I recommend A. Set `start_period` to 45 s in the image `HEALTHCHECK` (on `/healthz`), and record the same value for HAP-010's `/readyz` check.

**R4. Image** (criteria 2, 3)
- Two stages on `node:22-bookworm-slim`, with `npm ci --omit=dev --ignore-scripts`. Files stay root-owned; run as `USER node`.
- Set only `NODE_ENV=production HOST=0.0.0.0 PORT=3000`.
- Make `.dockerignore` deny by default: start with `**`, then re-allow:
  - root `*.js`, `index.html`, `live.css`, `wood.css`, `tem.svg`, and the nine root PNGs in `server.js:68-76`
  - `package.json`, `package-lock.json`, `db/*.js`, `db/migrations/*.sql`
  - `assets/retro/pack.js`, `assets/retro/*.png`, `assets/music/*.m4a`, and the two licence files
- Then exclude `*.test.js`, `test.js` and `gametrack*`. A new folder is then left out by default, and a new root module is included without an edit.
- In `check-image.sh`, require every file under `/app`, except `node_modules`, to appear in `git ls-files`. This catches unpublished art and town data (F11).

**R5. Prove the page's files are served** (criterion 6). Request these from the running container, expect 200, and compare bytes with the repo:
1. Every `src` and `href` in `index.html`.
2. Every tracked `assets/retro/*.png` except `collection.png` and `pet-preview.png`, which the server does not serve. This covers run-time names (F12).
3. The nine root PNGs, `tem.svg`, and every song in `rules.js`.
4. Every literal `assets/retro/*.png` in the page's JS and CSS. This catches a sheet that is used but was never published.

**R6. `check-image.sh` starts its own Postgres 17** on a private Docker network and removes it afterwards, so HAP-009 can reuse the script unchanged. Steps:
1. Start the server before migrating; expect exit 1.
2. Migrate twice; the second run says "up to date".
3. Start the server and wait for `/readyz`. Probe from a second container, not `docker exec` (F8).
4. Join, move, then `docker stop -t 30`. Expect exit 0 in under 15 s.
5. Start again and check the move survived.
6. Stop Postgres; expect `/readyz` 503 and `/healthz` 200.

**R7. CI layout** (criterion 1). Three jobs with no `needs`, on `ubuntu-latest`, with `contents: read`, no secrets, a timeout, and cancel-in-progress for PRs only:

| Job | Content |
|---|---|
| `test` | `npm ci`, syntax, then test files with `xargs -P 4 -n 1`, printing the name of each failure |
| `db` | `postgres:17` service; assert `TEST_DATABASE_URL` is set, then run `db.test.js` |
| `image` | Build for `linux/amd64`, then `check-image.sh` |

- Test files look safe to run in parallel: temp folders come from `mkdtemp`, and none opens a fixed port.
- Keep `db` separate because it asserts a save within 1 s (`db.test.js:112-116`), which a loaded runner could break.

**R8. Fix the flaky test in this ticket, before CI becomes a gate.** Add `keyGame: 0` to `live.test.js:336`. It is one line, with no game change. Do not add retries. Then run the whole suite about 30 times to look for other random failures (verify).

## Risks
- **Unclean stop:** if the old connection lingers, the lock can outlast the 30 s wait. The new server then exits 1 and relies on `restart: unless-stopped`. How `up --wait` treats that restart needs checking in HAP-010 (verify).
- **Failed final save:** exit 1 and the log line are the only signs. Deployment will not stop on them.
- **Public GM key:** without `GM_KEY`, the image accepts `GM9999` and logs it (`server.js:178,199`). This is acceptable only while the hostname stays closed until HAP-007.
- **Art licences:** `assets/kho/README.md:21,83` lists packs that forbid redistribution. A public Docker Hub image is another distribution of the published sheets. I did not check which sheets use those packs.

## Open questions
1. For Ming: will the Docker Hub repository be private or public? Private avoids the art question above.
2. For the planner: is `/readyz` = 200 in file mode acceptable, given that there is no lock? I suggest yes, stated in the plan.
3. For the planner: should `ci.yml`, `.dockerignore` and `scripts/check-image.sh` become High paths? They now guard what ships, but are Medium by default (`risk-tiers.yml:6`). I suggest at least `.dockerignore`.
