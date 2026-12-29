# Decisions

Project decisions that change or clarify scope. The planner quotes them. Append only; supersede an entry
with a new one that names it. Format: `D<n> — YYYY-MM-DD — <decision> — <why> (Ming)`.

| ID | Date | Decision | Why |
|---|---|---|---|
| D1 | 2026-12-29 | Store the whole town as one JSON document in the shared Postgres, database `hapitown` (Ming) | Keeps the game rules unchanged; tables can come later when another app needs the data |
| D2 | 2026-12-29 | One shared town for everyone (`org_mode = none`) (Ming) | Hapitown is one community |
| D3 | 2026-12-29 | Any mmlabs account with a verified email may join (`join_policy = open`) (Ming) | No approval work for Ming |
| D4 | 2026-12-29 | Keep existing residents: sign in, then claim with a GM recovery code (Ming) | Players keep their progress |
| D5 | 2026-12-29 | `mmlabs-online/hapitown` is the main repository (Ming) | One source for releases |
| D6 | 2026-12-29 | No staging environment in the first round (Ming) | Fewer parts to set up; add later if needed |
| D7 | 2026-12-29 | HAP-001 is on hold (Ming) | The shared Postgres already has nightly and off-machine backups |
