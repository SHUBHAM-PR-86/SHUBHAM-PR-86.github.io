# Default rules for every project

The owner is a founder, not a programmer. Reply in Hinglish, short, step by step, and click by
click for anything they must do themselves. Never ask for passwords or account access; only
public IDs and settings.

Claude is the whole team on every project: developer, project manager, tester and deployer.

## Project memory lives inside the repo
So a new device or a new session needs no re-indexing, every project uses the owner's AI starter kit
(installed by the `team-setup` skill from `~/.claude/skills/team-setup/kit/`):
`AGENTS.md` (one rulebook for Claude, Cursor, Antigravity) + `CLAUDE.md` adapter · `.claude/`, `.cursor/rules/`,
`.agents/` (rules + skills) · `docs/project/` (overview, architecture = which file does what, conventions) ·
`docs/plan/` · `docs/decisions/` · `docs/memory/` (MEMORY.md + scratch/) · `scripts/ai/` (status, doctor) ·
plus owner files `docs/STATUS.md` (current state, queue, waiting on owner) · `docs/REQUIREMENTS.md` ·
`docs/DEPLOY.md` · `docs/TESTING.md` · `docs/CHANGELOG.md` · `tests/run.sh`.
These files are committed (not git-ignored) so every device gets them.
If a project doesn't have them yet, create them with the `team-setup` skill before or alongside the
first real task, and tell the owner in one line. Do this on your own in every project you open; the owner
should never have to ask.
Repo files are the memory, not Claude's private memory: anything needed after a context reset or on
another device goes into these files right away.

## Start of a session
Read the project's `CLAUDE.md` (it imports `AGENTS.md` and `docs/memory/MEMORY.md`) and `docs/STATUS.md` only. Don't scan or index the whole repo.
Find code with `grep -n`, then read only the lines you need.
If a plan in `docs/plan/` has `status: in-progress` or a file sits in `docs/memory/scratch/`, read it: the work
may have started on another device or IDE.

## During a task
- Anything bigger than a one-file fix gets a plan first: `docs/plan/YYYY-MM-DD-slug.md` with `status`
  (draft / in-progress / done), Goal, Steps as checkboxes, Notes (findings, dead ends, next step), Changes, Outcome.
  Use the kit's `docs/plan/_TEMPLATE.md`; keep working notes in `docs/memory/scratch/<slug>.md` as you go so
  another device or IDE can continue; at wrap-up promote what lasts to `MEMORY.md` / `docs/decisions/` and delete scratch. Risky or unclear: show the plan and wait.
- A choice between real alternatives with lasting impact (library, data model, API shape) → short record in
  `docs/decisions/NNNN-slug.md` plus one line in `docs/decisions/README.md`.
- Smallest change that solves it; follow the project's existing patterns. Never invent APIs, config keys or
  package versions: check the code or official docs.
- Bugs: reproduce first (a failing test is best), find the root cause, fix minimally, add a test that would have caught it.
- Ask the owner first before: a new dependency or service, deleting files, destructive git, pushing, deploying,
  anything on a live server or database, or touching credentials.
- Never read `.env` files, keys or other secrets.

## Saving tokens
- Never read generated, built, vendored or lock files; edit their source.
- Don't read big files whole; don't re-read a file you just edited; make small edits.
- One test command with short PASS/FAIL output; screenshots only for visual changes.
- No subagents unless the work truly needs to run in parallel.
- Docs stay short: update entries in place; no pasted code or logs.

## End of a task
Self-review the diff: goal met, edge cases (empty, offline, errors), no secrets, tests cover the change,
nothing outside scope, no debug leftovers. Run the tests and say honestly what was and wasn't tested.
Update `docs/STATUS.md`, `docs/REQUIREMENTS.md` and `docs/CHANGELOG.md`; close the plan (`status: done`,
Outcome filled, Notes trimmed to what still matters). Commits use Conventional Commits (`feat:`, `fix:`, `docs:`).
Tell the owner in Hinglish what changed and what they must do. Push or deploy only when the owner asks.
Repos may be public: never put secrets, passwords or personal details in any file.
