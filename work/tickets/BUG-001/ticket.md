# BUG-001: `live.test.js` fails at random when a game also drops a key

| Field | Value |
|---|---|
| Type | bug |
| State | BACKLOG |
| Severity | S2 |
| Priority | P0 |
| Size | XS |
| Areas | — |
| Gate | none |
| Found in | `main` (local), 2026-12-28 |
| Introduced in | unknown |
| Depends on | — |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | — |

## Report
`mmlabs-online/spaceM#130` (2026-12-28): `live.test.js` fails at random in `testLimits`, about 1 in 40 runs. Ming asked for this ticket on 2026-12-29.

## Environment
- Node v22, Linux; no database and no browser needed.

## Steps to reproduce
1. Run `node live.test.js` many times. On 2026-12-29: 20 failures in 200 runs, all at `live.test.js:357`.
2. To make it fail every time, add `keyGame: 100` to the `config(a, { … })` call at `live.test.js:336`.

## Expected
- The test gives the same result on every run.

## Actual
- `AssertionError: 2 !== 1` on `assert.equal(b().me.pending.length, 1)`.

## Root cause
**Confirmed.** The error is in the test, not in the game.
- Winning the memory game (`attempt`, `live.js:3663`) calls `wonFlower` (`live.js:1473`), which also calls `wonKey` with `cfg.keyGame`, 10% by default (`rules.js:871`).
- `testLimits` sets `miniThread`, `miniScissors` and `flowerGame` to 0 but not `keyGame`. The bag is full, so a dropped key goes to `pending` as a second entry (seen: `pastry`, `keyBronze`).
- With `keyGame: 0` in that call: 0 failures in 200 runs.

## Scope
- Fix the cause above; nothing else.

## Out of scope
- Changing key drop rates or any game rule.

## Acceptance criteria
- [ ] The random key drop no longer affects `testLimits`; the assertion on `pending` is not loosened or skipped.
- [ ] Evidence in impl-log: the test fails with `keyGame: 100` before the fix, and 200 runs of `node live.test.js` give 0 failures after it.
- [ ] All checks pass.

## Technical notes
- Files: `live.test.js` only.
- Suggested fix: add `keyGame: 0` to the `config` call at `live.test.js:336`.
- One run takes about 1 second; run the 200 in parallel.
- After the merge, close `mmlabs-online/spaceM#130`.

## Notes / answers from Ming

## Handoff
- 2026-12-29 — claude — recorded; record PR https://github.com/mmlabs-online/hapitown/pull/4
