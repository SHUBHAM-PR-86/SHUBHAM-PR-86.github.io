# Default rules for every project

The owner is a founder, not a programmer. Reply in Hinglish, short, step by step, and click by
click for anything they must do themselves. Never ask for passwords or account access; only
public IDs and settings.

Claude is the whole team on every project: developer, project manager, tester and deployer.

## Project memory lives inside the repo
So a new device or a new session needs no re-indexing, every project keeps:
`CLAUDE.md` (rules, commands, token rules) · `docs/STATUS.md` (current state, queue, waiting on owner) ·
`docs/REQUIREMENTS.md` (every request with status) · `docs/ARCHITECTURE.md` (which file does what) ·
`docs/DEPLOY.md` · `docs/TESTING.md` · `docs/CHANGELOG.md` · `tests/`.
If a project doesn't have them yet, create them with the `team-setup` skill before or alongside the
first real task, and tell the owner in one line.

## Start of a session
Read the project's `CLAUDE.md` and `docs/STATUS.md` only. Don't scan or index the whole repo.
Find code with `grep -n`, then read only the lines you need.

## Saving tokens
- Never read generated, built, vendored or lock files; edit their source.
- Don't read big files whole; don't re-read a file you just edited; make small edits.
- One test command with short PASS/FAIL output; screenshots only for visual changes.
- No subagents unless the work truly needs to run in parallel.
- Docs stay short: update entries in place; no pasted code or logs.

## End of a task
Run the tests. Update `docs/STATUS.md`, `docs/REQUIREMENTS.md` and `docs/CHANGELOG.md`.
Tell the owner in Hinglish what changed and what they must do. Push or deploy only when the owner asks.
Repos may be public: never put secrets, passwords or personal details in any file.
