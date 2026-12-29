# Ming's to-do (things only Ming can do)

Agents read this before `/run`. A ticket waits on an item only if it lists the item in `Needs Ming`.
Tick (`- [x]`) and date items when done. `/run` adds plan-approval and escalation items here.
Never write a secret value here: name the secret and where Ming puts it.

## Always
- Review and merge the PRs that `/run` opens (`/status` lists them). Agents never merge.

## Open
Details: `docs/migration-mmlabs.md` §5 and §6. No ticket waits on these items; each says when it is due.
- [ ] **M-2** — Before the first release: create `mingming21400/hapitown` on Docker Hub; add Actions secrets `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN`, `DEPLOY_REPO_TOKEN` to the hapitown repo. Optional: `MMLABS_RELEASE_CREDENTIAL`.
- [ ] **M-3** — When the HAP-010 PR is open in the deployment repo: run `bash postgres/scripts/add-app-db.sh hapitown` on its branch, commit, merge, and check that `deploy-postgres` is green.
- [ ] **M-4** — Milestone A, after HAP-009, M-2 and M-3: push `release/0.1.0` from `main`, then merge the deployment PR. Do not open a public hostname yet.
- [ ] **M-5** — Before Milestone B: `register-app` for `hapitown` (origin `https://hapitown.mmlabs.online`, `open`, `none`; `dry_run` first); create and assign role `hapitown:gm`; allow the hostname in Turnstile.
- [ ] **M-6** — Milestone B, after HAP-004 to HAP-007, HAP-011 and M-5: release, then follow the cutover guide. Create the Cloudflare hostname last.
- [ ] **M-1** — After M-6 and HAP-002: run the playtest with at least 5 people on real devices for 30 minutes, then fill in the results sheet (`TODO.md` T-02).
- [x] **M-7** — Approve plan for HAP-003: `work/tickets/HAP-003/plan.md` (branch `claude/great-hamilton-2squd9`). Done 2026-12-29.
- [x] **M-8** — Approve plan for HAP-008: `work/tickets/HAP-008/plan.md` (branch `claude/great-hamilton-2squd9`). Done 2026-12-29.
