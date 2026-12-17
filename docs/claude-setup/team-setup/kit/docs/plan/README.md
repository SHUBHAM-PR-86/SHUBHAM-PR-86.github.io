# Plans

Every non-trivial task gets a plan here **before** code changes, written by whichever AI (or human) does the task.

- File name: `YYYY-MM-DD-<short-kebab-slug>.md`
- Format: copy `_TEMPLATE.md` exactly
- Status lifecycle: `draft` → `approved` → `in-progress` → `done` (or `abandoned`)
- One task = one file. Plans are kept after completion as project history.
- Working notes go to `docs/memory/scratch/<same-slug>.md`, not here.

Claude Code's plan mode also writes here (via `plansDirectory`), with random file names. Those get renamed to the format above once approved.

List active work: `bash scripts/ai/status.sh`
