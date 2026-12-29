Status: READY

# Plan — HAP-008: Add CI, the Docker image and safe shutdown

## For Ming to confirm
Approving the plan accepts the proposals in 1 and 2. Points 3 and 4 need no answer now.

1. **Two more High paths.** `.dockerignore` decides which files are published, and `scripts/check-image.sh` is the check that catches a mistake. Proposal: add both to High. `ci.yml` stays Medium.
2. **A failed last save does not stop a deployment.** If Postgres is unreachable while the server shuts down, it tries for about 10 s, logs the failure and exits 1. The changes not yet saved are lost. Proposal: accept this; the only alternative is to refuse to stop, and Docker then kills the server after 30 s.
3. **Docker Hub visibility (your choice in M-2, before the first release).** This ticket pushes nothing.
   - Public: `deploy-simap.yml` has no `docker login`, so a public image needs no extra setup.
   - Private: works only if Docker on the home server is already signed in to an account that can read the repository. HAP-010 would have to check that.
   - Proposal: public. The image adds no art that this public GitHub repository does not already show.
4. **Existing licence problem, not caused by this ticket.** `assets/retro/xmas.png` contains art from Winter Free, which forbids redistribution (`assets/retro/README.md:54`). It is already public on GitHub, and a public image would be a second copy. Proposal: a separate ticket to replace that art, whichever visibility you choose.

Until HAP-007, the image accepts the public GM key `GM9999` when `GM_KEY` is not set. The hostname must stay closed until then, as already planned.

## Scope summary
- `docs/migration-mmlabs.md` §4.1, `ci.yml`: "Chạy cho PR và `main`, trên máy của GitHub. `node --check`, mọi `*.test.js`, kiểm thử DB với Postgres 17, dựng image và chạy thử".
- `Dockerfile`: "`node:22-bookworm-slim`, chạy bằng user `node`, cổng 3000. Chỉ chép tệp cần để chạy".
- `.dockerignore`: "Loại `.town*.json*`, `.env*`, `assets/kho`, `playtest`, `work`, kiểm thử".
- `server.js`: "`/healthz` (còn sống), `/readyz` (đã giữ khoá và ghi được DB). Khi nhận SIGTERM: ngừng nhận thao tác, ghi nốt, nhả khoá, thoát".
- `scripts/check-image.sh`: "Chạy thử image trước khi mở PR triển khai".
- `work/decisions.md` D1 (one JSON document in the shared Postgres) and D5 (`mmlabs-online/hapitown` is the main repository). The other decisions do not affect this ticket.

## Acceptance criteria → verification
| # | Criterion | How the reviewer verifies it |
|---|---|---|
| 1 | CI runs on PRs and `main` on GitHub-hosted runners: syntax, all tests, Postgres 17 integration tests, image build and smoke test | Read `ci.yml` (triggers, `ubuntu-latest`); jobs `test`, `db` and `image` are green on this PR; the `db` log ends with "Database: … OK", not SKIPPED |
| 2 | Non-root, port 3000, `linux/amd64`, includes the migration command | `check-image.sh` › config, migrate |
| 3 | No town data, `.env*`, original art packs, tests or `work/` | `check-image.sh` › files. Also build once with dummy `.town.x.json`, `.env.x` and `assets/retro/zz-original.png` in a scratch copy: the first two are left out and the check rejects the third |
| 4 | `/healthz` reports the process; `/readyz` succeeds only when the writer lock is held and saving works | `town-store.test.js › ready`; `server.test.js › health`; `check-image.sh` › Postgres stopped |
| 5 | On SIGTERM: stop taking actions, save, release the lock, exit | `server.test.js › shutdown`; `db.test.js › shutdown`; `check-image.sh` › stop and restart |
| 6 | Every script, image and song the page requests is served from the image | `check-image.sh` › served files |

## Ming verification after merge
- The `ci` run on `main` is green.
- Optional: in the GitHub branch rules for `main`, require the checks `test`, `db` and `image`.

## Files to create / modify
| File | Change | Required because | High path? |
|---|---|---|---|
| `server.js` | Health routes, signal handling, last save in file mode | Criteria 4, 5 | Yes |
| `db/town-store.js` | Add `ready()` | Criterion 4 | Yes |
| `Dockerfile` | New image | Criterion 2 | Yes |
| `.dockerignore` | New, deny by default | Criterion 3 | Proposed |
| `scripts/check-image.sh` | New image check, reused by HAP-009 | Criteria 2–6 | Proposed |
| `.github/workflows/ci.yml` | Three jobs | Criterion 1 | No |
| `server.test.js`, `town-store.test.js`, `db.test.js` | Tests below | Criteria 4, 5 | No |
| `live.test.js` | Line 336: add `keyGame: 0` | A 10% random key drop would fail CI at random | No |
| `.claude/loop.config.md` | `## CI/CD` section; High paths; remove "none exist yet" | Ticket scope, point 1 | No |
| `.github/risk-tiers.yml` | Same High paths | Must mirror `loop.config.md` | Yes |
| `README.md` | Stopping saves; health routes; build and check the image; test note at line 716 | Operation changes | No |
| `TECHNICAL_SPEC.md` | `server.js` row, store methods, test table | Must match the code | No |

## Data model / migration
None.

## API contract
| Method | Path | Request | Response | Codes | Permission |
|---|---|---|---|---|---|
| GET | `/healthz` | — | `ok` | 200 | Public |
| GET | `/readyz` | — | `ok` / `not ready` | 200 / 503 | Public |

The bodies never contain a revision, error code or host name. `/api` is unchanged; during shutdown it gives the existing pause message.

## Tests to write
| Test (file › name) | Covers |
|---|---|
| `town-store.test.js › ready` | True when idle and connected; false at once on a lost connection; still false when reconnecting works but writes fail; false when a write hangs for 10 s; true after recovery; false after `close()` |
| `server.test.js › health` | `/healthz` is 200 while the stub store is not ready; `/readyz` is 503, then 200 |
| `server.test.js › shutdown` | A real `server.js` with its own `TOWN_FILE`, `PORT=0` on loopback, and a client holding a half-sent request. Join, move, SIGTERM: exit 0 within 5 s and the file has the last position |
| `db.test.js › shutdown` | A real `server.js` on the test database: `/readyz` 200, join, move, SIGTERM, exit 0; the row has the last position and a new store gets the lock at once. A second server still waiting for the lock exits promptly on SIGTERM |

## Approach
1. **Flaky test.** Add `keyGame: 0`. Run the whole suite 20 times to look for other random failures, and record the result in `impl-log.md`. Fix another one here only if it is also a test-only one-liner; otherwise report it before CI becomes required.
2. **Store.** `ready()` is true when there is a connection, no pending retries, the store is not dead or closing, and the oldest unsaved change is under 10 s old. It sends no query, because the route is public. `client` is set only while the lock is held.
3. **`server.js`.**
   - The file store remembers the latest town and gains `close()` (write it, then block actions) and `ready()` (last write worked, not closed). `main()` creates either store and passes it to `createTownServer`.
   - **Trap:** the listen-error handler may close only the Postgres store. Closing the file store there would overwrite a running town with an old copy.
   - Install the SIGTERM and SIGINT handlers before opening the store. Before listening, a signal exits at once, because there is nothing to save.
   - After listening, the first signal runs `server.close()` and `store.close()` together, and `server.closeAllConnections()` after 2 s. Then exit 0, or 1 if the save failed or threw. Ignore later signals.
   - Once `server.listening` is false, answers carry `Connection: close`.
   - Keep listening only after the lock is held, as now.
4. **Image.**
   - Two stages on `node:22-bookworm-slim`: `npm ci --omit=dev --ignore-scripts`, then the files. Files stay owned by root; `USER node`; `CMD ["node","server.js"]`.
   - Set only `NODE_ENV=production HOST=0.0.0.0 PORT=3000`. The `HEALTHCHECK` calls `/healthz` with a 45 s start period, because the lock wait can take 30 s.
   - `.dockerignore` starts with `**` and re-allows the list in consult R4, including `trivia.js` (through `*.js`), `db/` and the two licence files. It then excludes tests and `gametrack*`.
5. **`check-image.sh <image>`** starts its own Postgres (`pgvector/pgvector:pg17-trixie`, as in production) on a private Docker network. It always removes what it created.
   - *Config:* user, port, command, `linux/amd64`, exact app variables, no secret-like names.
   - *Files:* everything in `/app` outside `node_modules` is in `git ls-files`; no tests, `work/`, `playtest/`, `assets/kho/`, `.town*`; no `.env*` anywhere.
   - *Migrate:* the server exits 1 before migration; the first migrate applies, the second says "up to date".
   - *Run:* use the production restrictions (`--cap-drop ALL`, `no-new-privileges`) and probe from a second container, so a wrong `HOST` is caught. Wait for `/readyz` 200 and Docker "healthy".
   - *Served files:* compare bytes with the repository for `/`, every `src` and `href` in `index.html`, every tracked `assets/retro/*.png` except `collection.png` and `pet-preview.png`, the nine root PNGs, `tem.svg`, every song in `rules.js`, and every literal `assets/retro/*.png` in the page's JS and CSS.
   - *Stop:* join, move, `docker stop -t 30`: exit 0 in under 15 s. Start again: the position is kept. Stop Postgres: `/readyz` 503, `/healthz` 200.
6. **`ci.yml`.** Three independent jobs on `ubuntu-latest`, with `contents: read`, no secrets and a timeout. Newer pushes cancel older runs on PRs only.
   - `test`: `npm ci`, syntax, then all test files, 4 at a time, naming each failure.
   - `db`: the same Postgres image as a service on loopback; run the `db` check from `loop.config.md`, which fails when `TEST_DATABASE_URL` is missing.
   - `image`: build for `linux/amd64`, then `check-image.sh`.
7. **Settings and docs.** CI/CD section: type `server-db`, stack `node-npm`, commands, image, `/healthz`, `hapitown.mmlabs.online`, release model `branch-pr`.

Rules: trial runs use their own `TOWN_FILE` and never port 3210. For a trial build here, any proxy or CA workaround stays outside the repository, for example a temporary base image passed with `docker build --build-context`.

## Specialist input used
`consult-software-architect.md`:
- Adopted: R1 except its hard timer, R2 to R8, and file-mode `/readyz` = 200 (its question 2).
- Changed: no 20 s hard timer, because the save (about 11 s) and the connections (2 s) are already limited and Docker stops the process at 30 s. The suite runs 20 times, not 30. The CI database is production's image, not `postgres:17`.

HAP-003 follow-ups:
- Done here: flaky `testLimits`, save on SIGTERM, `db.test.js` on Postgres 17.
- Left for HAP-010: a direct Postgres connection without a transaction pooler, `log_parameter_max_length = 0` for the role, a 45 s start period on the `/readyz` check, and how `up --wait` treats a restart when the old lock lingers.
- Not included: adding `db/**` to the security review trigger, and the log wording when `serialize` throws.

## Assumptions
- In file mode there is no lock, so `/readyz` reports only whether the last write worked. Production cannot use file mode.
- In a quiet town, a connection that dies silently shows in `/readyz` only after about 60 s.
- Players see the pause message or a lost connection for a few seconds during a replacement.
- Estimated diff: about 420 lines, more than half in tests and `check-image.sh`.
- Hotspots: `server.js` is also changed by HAP-004 to HAP-007. No other ticket is in progress.

## Blocking questions
None.

## Split proposal
None. The image check depends on the health routes and the shutdown, so splitting would leave a slice that cannot be verified.
