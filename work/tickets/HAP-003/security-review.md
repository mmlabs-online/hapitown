## Attempt 1

# Security review: HAP-003, attempt 1

**Result: no 🔴. Two 🟡 introduced or made relevant by this change, four 🟢 notes, and one 🟢 pre-existing item.** From the security side, nothing blocks merge.

**Method and limits**
- This was a static read only. I had no shell, so I ran no tests, no `git diff` and no `npm audit`.
- I split "introduced" from "pre-existing" using the plan, the impl-log and the code, not a diff.
- I read `server.js`, `db/*`, the migration, `package.json`, `db.test.js` and `town-store.test.js` in full. For `README.md`, `server.test.js`, `package-lock.json`, `live.js` and `warden.js` I read only the relevant parts.
- I opened no `.env*` or `.town*.json*` file.

## Findings: introduced or made relevant by this change

### 🟡 1. The new secret and the new dump have no `.gitignore` protection (CWE-538)
**Where:** `/home/user/hapitown/.gitignore:1-3`, `/home/user/hapitown/README.md:669-681`

- **Risk:** The repo is public. This change adds two sensitive things that are easy to leave in the working folder:
  - `DATABASE_URL`, which holds a password and is often put in `.env`.
  - The `pg_dump` file that the README now tells the operator to make before a restore. It holds every session token, any live recovery code (`warden.js:212`) and up to 14 daily copies.
- `.gitignore` covers `.town*.json*` but not `.env*` or dump files, so `git add -A` would publish them. The gap is old; the reason it matters is new. I found no credential in the files I reviewed.
- **Fix:** add these lines to `.gitignore`. Do not ignore `*.sql`, because that would hide migrations.
  ```
  .env*
  *.dump
  *.pgdump
  ```
- In the README, give a concrete command that writes outside the repo with private permissions, for example `(umask 077; pg_dump -Fc "$DATABASE_URL" -f ~/hapitown-YYYY-MM-DD.dump)`. Repeat the "Không chia sẻ tệp này" warning from line 665 there.

### 🟡 2. Restoring a daily copy brings back revoked sessions (CWE-613)
**Where:** `/home/user/hapitown/README.md:681-687`; cause in `/home/user/hapitown/db/town-store.js:15-18`

- **Risk:** `town_history` keeps the full state, including `users[].token` and `w.recovery`. When a character is recovered, `warden.js:240-242` deletes the code and issues a new token, which signs the old device out.
  - Restoring a copy from before that moment makes the old token valid again and locks out the rightful player.
  - It also undoes later bans, and makes a used recovery code work again if it is within its 24 hours.
- The README does not mention this. It needs a manual restore by Ming, so it does not block.
- **Fix:** add a warning beside the SQL: after a restore, re-check bans and recoveries made after that day, and issue new recovery codes for affected characters. HAP-004 plans to ignore browser session tokens in shared mode, which removes the token part there.

### 🟢 3. Slow-query logging on the shared Postgres could record the whole town (CWE-532)
**Where:** `/home/user/hapitown/db/town-store.js:137`

- **Risk:** The app itself logs only codes. But the state is a bind parameter, and if the server has `log_min_duration_statement` or `log_statement` on, Postgres by default logs parameter values in full. Tokens would then reach the shared logs. I cannot see that server's settings.
- **Fix (HAP-010 or Ming, not this PR):** as a superuser, run `alter role hapitown set log_parameter_max_length = 0`. Leave `log_parameter_max_length_on_error` at its default of 0.

### 🟢 4. Production mode still accepts the public GM key `GM9999` (CWE-1392)
**Where:** `/home/user/hapitown/server.js:177-178`

- The default key is pre-existing. What is new is a production check that requires `DATABASE_URL` but not `GM_KEY`. A production start without `GM_KEY` gives GM rights to anyone who enters the documented code; there is only a log line at `server.js:202`.
- HAP-007 already has the criterion that `GM9999` must not work in shared mode, and `docs/migration-mmlabs.md` keeps the hostname closed until then. So this is a note, not a should-fix.
- **Fix:** keep that order. If the hostname could open earlier, refuse to start in production without `GM_KEY`.

### 🟢 5. Encryption to Postgres depends entirely on the URL (CWE-319)
**Where:** `/home/user/hapitown/db/town-store.js:27-34`, `/home/user/hapitown/db/migrator.js:86`

- Without an `sslmode` in the URL, `pg` connects in plaintext and gives no warning. This is acceptable for the planned private Docker `db` network.
- **Fix:** if the database is ever reached across another network, put `sslmode=verify-full` in the URL. No code change now.

### 🟢 6. Migration errors print the raw Postgres message
**Where:** `/home/user/hapitown/db/migrator.js:141`, `/home/user/hapitown/db/migrate.js:22`

- `detail` is correctly left out, but some Postgres messages quote a value, such as a failed cast. The current migration only creates tables, so nothing can leak today.
- **Fix:** none now. When a later migration transforms `state`, print only `err.code`.

## Findings: pre-existing, not caused by this change

### 🟢 7. Session tokens and recovery codes are stored in plain text (CWE-312)
**Where:** `/home/user/hapitown/live.js:3983` and `:4134`, `/home/user/hapitown/warden.js:212`

- The file mode already does this, with file mode 0600. This change extends it to the database, the 14 copies and the shared server's nightly backup, so anyone who can read those can take over a session.
- **Fix:** no change in this ticket, since the approved plan keeps the document format. HAP-004 is the right place. Until then, limit read access to the `hapitown` database and its backups.

## Checked, no finding
- **SQL injection:** state, revision and writer are all bound parameters. The only interpolated value in the runtime code is a constant lock key. `db.test.js` interpolates a random name it generates itself.
- **Secrets in output:** store start-up errors are rebuilt from fixed text plus a code. The migrator's connection error omits the URL. `onFatal` prints fixed text.
- **Second writer:** each save is conditional on both `revision` and `writer`, so a stale process that lost its lock cannot overwrite the row. A start-up error exits and is never treated as an empty town.
- **Pause gate:** `store.blocked()` runs before `JSON.parse` and `api()` (`server.js:159`) and before the timer's `settle()` (`server.js:21`). No API action bypasses it.
- **Static files:** the server uses an allowlist. `/db/*`, `/package.json` and `/node_modules/*` are not served.
- **Test safety:** `db.test.js` reads only `TEST_DATABASE_URL`, accepts only loopback, refuses query strings (so no `?host=` override) and port 15432, and uses its own random database. The URL in `loop.config.md:31` is loopback with no password.
- **Dependencies:** `pg` is the only direct one. Every lockfile entry I listed resolves to registry.npmjs.org with a sha512 hash, and none declares an install script. I did not check known advisories.
- **High path:** `db/**` is present in `.github/risk-tiers.yml:17`.

## Follow-ups (out of scope)
- `.claude/loop.config.md:71`: the security review trigger lists `server.js`, `live.js` and `warden.js`, but not `db/**`. A later ticket that changes only the store or a migration would not trigger this review by path. Suggest adding `db/**`.
- HAP-010: apply the role logging setting from finding 3.
- HAP-004: consider removing old `token`, `lastToken` and `recovery` values from the shared-mode state and from existing `town_history` rows.
