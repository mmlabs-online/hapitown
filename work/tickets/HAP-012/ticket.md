# HAP-012: Guide new residents through their first 3 minutes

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
A new player who has not read the README finds a room and finishes a first activity without help.

## Scope reference
- `TODO.md` P1, T-05: "Hướng dẫn 3 phút đầu. Dẫn người mới từ thuê phòng đến hoạt động đầu tiên. Xong khi người chưa đọc README tự làm được."
- `BRAINSTORMING.md`, "Cùng chọn việc để làm": the first 3 minutes run from receiving stamps to having a home, including a stay at the shelter.

## Scope
- On-screen guidance that names the next step and leads to it, from the first entry to the first activity.
- Build on the existing "Chào phố" steps (`home`, `meet`, `work`, `game`) and their progress.

## Out of scope
- New rewards, or changes to the reward per step.
- Rewriting the guide window (`guide.js`).
- Sign-in and sign-up screens (HAP-005, HAP-006).

## Acceptance criteria
- [ ] After creating a character, the player sees the next step without opening any window.
- [ ] Each step can take the player to the right place or window, and the next step appears when it is done.
- [ ] A player with too few stamps for a room is shown a way to a home (work or social housing).
- [ ] The player can hide the guidance and open it again; progress survives a reload.
- [ ] Residents who finished "Chào phố", or joined before it existed, do not see the guidance.
- [ ] It works at phone width, and in both solo mode and server mode.

## Technical notes
- Today the steps are listed only inside the "Sổ phố" window (`ui.js:4176`); progress is `u.welcome`, paid by `greet` (`live.js:3898`), steps in `rules.js:944`.
- Files: `ui.js`, `live.css`; `live.js` only if a step needs new data (old saves need a default).
- Gate is `none` because no High path is expected. A new browser file needs the allowlist in `server.js` (High): then the plan needs Ming's approval first.
- T-05 is proven only with real people: M-1 should include at least one player who has not read the README.

## Test plan
- Unit: extend `welcome.test.js` for any change to steps or progress.
- Manual: a new character in a browser at desktop and phone width, once with enough stamps and once without.
- Never use live town data or port 3210.

## Notes / answers from Ming

## Handoff
