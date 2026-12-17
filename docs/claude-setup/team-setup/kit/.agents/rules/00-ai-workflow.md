---
trigger: always_on
description: Core AI workflow for this repo (plans, repo memory, decisions). Points to AGENTS.md.
---

All project rules live in `AGENTS.md` at the repo root. Follow it fully; this file only adds Antigravity specifics.

- **Session start:** read `docs/memory/MEMORY.md` and check `docs/plan/` for plans with `status: in-progress`, plus `docs/memory/scratch/` for open work.
- **Plans:** your Implementation Plan / Task List artifacts are not the record. Save every plan to `docs/plan/YYYY-MM-DD-<slug>.md` in the `docs/plan/_TEMPLATE.md` format **before** changing code, and keep its checklist updated.
- **Working memory:** write notes to `docs/memory/scratch/<slug>.md` while working. Knowledge Items are not the record; repo files are.
- **Finish:** run the `wrap-up` skill. Promote decisions to `docs/decisions/` and learnings to `MEMORY.md`, close the plan, delete the scratch file.
- **Skills:** in `.agents/skills/`.
