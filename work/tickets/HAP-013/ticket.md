# HAP-013: Make the main windows usable on phones

| Field | Value |
|---|---|
| State | BACKLOG |
| Priority | P1 |
| Size | M |
| Areas | ui, ux |
| Gate | none |
| Depends on | — |
| Needs Ming | — |
| Attempts | 0 |
| Created | 2026-12-29 |
| Claimed by | — |
| PR | — |

## Goal
Players on a phone can buy a home, manage their bag, bid in an auction and join a party.

## Scope reference
- `TODO.md` P1, T-09: "Thử giao diện trên điện thoại. Kiểm tra kệ nhà đất, túi đồ, đấu giá và bàn tiệc ở màn hình hẹp."
- `playtest/lan-02/KET_QUA.md`: phones have not been tried yet.

## Scope
- Check four places on narrow screens: the real-estate shelf, the bag, the auction and the birthday party table.
- Fix the layout and touch problems found there.

## Out of scope
- Other windows: list their problems in impl-log for a follow-up ticket.
- A new design or a separate mobile version.
- Sync payload size (T-17).

## Acceptance criteria
- [ ] In the four places, at 360 and 390 px wide in portrait, nothing is cut off and the page does not scroll sideways.
- [ ] Every action in the four places can be done by touch alone; nothing needs hover or a keyboard.
- [ ] Prices, item details and the confirm buttons can be read and reached while the window is open.
- [ ] Desktop layout of the four places is unchanged.
- [ ] impl-log lists each problem found, with its fix or the reason it was left.

## Technical notes
- Files: `live.css`, `wood.css`, `ui.js`, `controls.js`.
- Narrow-screen rules already exist at several widths (480, 560, 600, 850 px…) in `live.css`, `wood.css` and `index.html`; reuse them where possible.
- Default to confirm in the plan: 360 and 390 px. `TODO.md` only says "narrow screens".
- Emulation does not replace a real phone; real devices are covered in M-1.

## Test plan
- Manual: scripted browser at both widths with touch on, screenshots before and after for each place.
- Unit: existing tests keep passing.
- Never use live town data or port 3210.

## Notes / answers from Ming

## Handoff
