# HAP-005: Add sign-in, account choice and sign-out

| Field | Value |
|---|---|
| State | BACKLOG |
| Priority | P0 |
| Size | M |
| Areas | ui, ux, security |
| Gate | plan-approval |
| Depends on | HAP-004 |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | — |

## Goal
Someone already signed in to another mmlabs app enters Hapitown with one click.

## Scope reference
- `docs/migration-mmlabs.md` §3 (HAP-005).
- `work/decisions.md` D1–D6.

## Scope
- Vendored `@mmlabs/auth-client` release, with its SHA-256 checked.
- "Tiếp tục với…", sign-in, account switch, sign-out, first-time choice between a new resident and a recovery code.

## Out of scope
- Sign-up, email verification and password pages (HAP-006).

## Acceptance criteria
- [ ] A browser already signed in to mmlabs sees its accounts and enters without typing a password.
- [ ] Joining Hapitown happens only after the player clicks to continue.
- [ ] Tokens stay in page memory and renew without interrupting play.
- [ ] Signing out or switching account in one tab updates the other tabs.
- [ ] When Identity cannot be reached, the player sees a clear Vietnamese message and can retry.
- [ ] The screens work at phone width; solo mode shows no sign-in.

## Technical notes
- Files: `index.html`, `ui.js`, new auth script, `server.js` allowlist (High), CSS.
- The client is ES modules; the game uses plain scripts and has no build step.
- Production Identity ignores localhost origins, so tests use a fake Identity server.

## Test plan
- Playwright with a fake Identity server at desktop and phone widths; allowlist checks in `server.test.js`.
- Never use live town data or port 3210.

## Notes / answers from Ming
- 2026-12-29: Ming approved the migration plan and its defaults. Each ticket's own plan still needs approval.

## Handoff
