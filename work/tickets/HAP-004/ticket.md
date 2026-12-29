# HAP-004: Verify mmlabs tokens and link accounts to residents

| Field | Value |
|---|---|
| State | BACKLOG |
| Priority | P0 |
| Size | M |
| Areas | api, security |
| Gate | plan-approval |
| Depends on | HAP-003 |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | — |

## Goal
A resident belongs to an mmlabs account, so players reach their character from any browser and nobody else can.

## Scope reference
- `docs/migration-mmlabs.md` §3 (HAP-004).
- `work/decisions.md` D1–D6.

## Scope
- Token verification with `jose` and cached public keys.
- New resident field `account` (the token `sub`); create a resident or claim one with a recovery code.
- Per-account rate limit on `/api`.

## Out of scope
- Sign-in screens (HAP-005, HAP-006), GM role (HAP-007).

## Acceptance criteria
- [ ] Tokens that are forged, expired, for another app, unverified, or not ES256 are refused.
- [ ] In shared mode the server identifies players only by the verified account, ignores session tokens from the browser and never sends one back.
- [ ] One account has at most one resident, and one resident at most one account.
- [ ] A first sign-in can create a resident or claim an old one with a valid GM recovery code.
- [ ] GM bans take effect on the next request.
- [ ] Old saves without `account` load normally; solo mode and `TOWN_FILE` development mode still work.
- [ ] With `NODE_ENV=production` the server refuses to start without `MM_IDENTITY_ISSUER`.

## Technical notes
- Files: `server.js` (High), `live.js`, `warden.js`, new verifier module, tests.
- Contract: org-admin-api `docs/consumers.md`, "Verifying (backend) checklist". Pattern: simap `src/server/identity/`.
- Never log tokens, emails or decoded claims. Do not store the email in the town state.
- GM removal and test residents must release or have no account.

## Test plan
- Locally generated keys for every refusal; linking, claiming, banning and rate limit through the HTTP handler.
- Never use live town data or port 3210.

## Notes / answers from Ming
- 2026-12-29: Ming approved the migration plan and its defaults. Each ticket's own plan still needs approval.

## Handoff
