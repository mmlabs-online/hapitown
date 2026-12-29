# HAP-014: Test the main player flow in a real browser

| Field | Value |
|---|---|
| State | BACKLOG |
| Priority | P1 |
| Size | M |
| Areas | architecture |
| Gate | none |
| Depends on | HAP-008 |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | — |

## Goal
A change that breaks entering the town, buying or reselling a home, or opening a party is caught before it is merged.

## Scope reference
- `TODO.md` P1, T-10: "Test trên trình duyệt thật. Tự động hoá luồng vào phố, mua nhà, bán lại, mở tiệc."
- `TECHNICAL_SPEC.md` §10: "Chưa có test tự động trên trình duyệt thật."

## Scope
- One automated browser flow against a local server: enter the town, buy a home, resell it, open a birthday party.
- Run it in CI and document how to run it locally.

## Out of scope
- Sign-in and account flows (tests in HAP-005 and HAP-006).
- Screenshot comparison, load tests, several browsers.

## Acceptance criteria
- [ ] One command runs the flow in Chromium: enter the town, buy a home, resell it, open a party.
- [ ] Each step checks what the player sees on screen, not only the server state.
- [ ] An uncaught error in the page fails the test.
- [ ] The test starts its own server on a free port with a temporary `TOWN_FILE` and leaves nothing behind.
- [ ] CI runs it on every PR; 20 runs in a row pass.
- [ ] The existing test command still works on a machine without a browser, and the Docker image contains no test dependency.

## Technical notes
- Files: new test file, `package.json` and lockfile (dev dependency), `ci.yml` (from HAP-008), `TECHNICAL_SPEC.md` §10, Checks in `.claude/loop.config.md`.
- The current check runs every `*.test.js` in the root, so the browser test needs another name or folder.
- Suggested tool: Playwright, which HAP-005 and HAP-006 also plan to use.
- A party needs the resident's birthday to be today in town time, and buying a home needs enough stamps: prepare both in the test's own town data. No test hook may be added to `server.js` (High path).

## Test plan
- Break one step on purpose (for example, hide the buy button) and check that the test fails; record it in impl-log.
- Never use live town data or port 3210.

## Notes / answers from Ming

## Handoff
