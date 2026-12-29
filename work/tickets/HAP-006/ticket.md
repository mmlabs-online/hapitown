# HAP-006: Add sign-up, email verification and password reset

| Field | Value |
|---|---|
| State | BACKLOG |
| Priority | P0 |
| Size | M |
| Areas | ui, ux, security |
| Gate | plan-approval |
| Depends on | HAP-005 |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | — |

## Goal
A new player can create an mmlabs account and recover a password without leaving Hapitown.

## Scope reference
- `docs/migration-mmlabs.md` §3 (HAP-006).
- `work/decisions.md` D1–D6.

## Scope
- Sign-up and forgot-password screens with Turnstile.
- Pages `/verify-email` and `/reset-password`.

## Out of scope
- Changing the display name or email; invitations.

## Acceptance criteria
- [ ] A new player can sign up, verify the email and enter the game.
- [ ] An unverified player sees why they cannot enter and can resend the email.
- [ ] Both link pages remove the token from the address bar at once and send `Referrer-Policy: no-referrer`.
- [ ] Used or expired links, weak passwords and rate limits each show a clear Vietnamese message.
- [ ] Forgot-password never reveals whether an email has an account.

## Technical notes
- Files: `server.js` routes (High), auth script, CSS.
- Contract: org-admin-api `docs/consumers.md`, "Email verification" and "Password reset".
- The Turnstile site key is public configuration; the hostname is allowed in M-5.

## Test plan
- Playwright with a fake Identity server for each outcome; headers in `server.test.js`.
- Never use live town data or port 3210.

## Notes / answers from Ming
- 2026-12-29: Ming approved the migration plan and its defaults. Each ticket's own plan still needs approval.

## Handoff
