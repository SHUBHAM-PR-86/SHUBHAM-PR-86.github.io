# Claude setup for all projects

Two files make every project work the same way, on any computer.

| File here | Copy it to | What it does |
|---|---|---|
| `global-CLAUDE.md` | `~/.claude/CLAUDE.md` | Default rules Claude reads in every project on this computer. |
| `team-setup/` (whole folder) | `~/.claude/skills/team-setup/` | The `/team-setup` command: installs the starter kit (`AGENTS.md`, `docs/`, `tests/`) in any project. |

New computer: clone this repo, then tell Claude:
"docs/claude-setup/README.md padho aur global setup kar do"
(or copy them by hand to the places above).
