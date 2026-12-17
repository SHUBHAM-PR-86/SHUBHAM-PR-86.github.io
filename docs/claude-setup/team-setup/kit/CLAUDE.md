@AGENTS.md
@docs/memory/MEMORY.md

## Claude Code specifics

- All rules live in `AGENTS.md` (imported above). Don't duplicate them here.
- Plan mode writes plans to `docs/plan/` (set by `plansDirectory` in `.claude/settings.json`). Plan mode gives files random names: once the plan is approved, rename the file to `YYYY-MM-DD-<slug>.md` and make sure it follows `docs/plan/_TEMPLATE.md` (frontmatter + sections).
- Auto memory is turned off for this repo (`autoMemoryEnabled: false`) so memory lives only in the repo's `docs/`. Use `docs/memory/scratch/` while working and `MEMORY.md` / `docs/decisions/` for what's durable.
- A SessionStart hook runs `scripts/ai/status.sh` and shows active plans and scratch files. Act on that output (§3 of AGENTS.md).
- Skills are in `.claude/skills/` (a generated mirror of `.agents/skills/`). Edit skills in `.agents/skills/`, then run `scripts/ai/sync-skills.sh`.
- Subagent `code-reviewer` (`.claude/agents/`) is available for an independent review before wrap-up on larger changes.
