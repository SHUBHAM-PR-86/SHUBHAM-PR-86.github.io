# AI Starter Kit: how it works

A stack-agnostic AI layer you drop into any repo (mobile, backend, web, full-stack, CLI, library).
It contains no framework code. It makes Claude Code, Cursor, and Antigravity share **one rulebook, one plan folder, and one memory**, all stored as Markdown in the repo.

## 1. Layout

```
AGENTS.md                         ← the rulebook (single source of truth)
CLAUDE.md                         ← Claude adapter: imports AGENTS.md + MEMORY.md
.claude/
  settings.json                   ← plans → docs/plan, auto-memory off, secret-read deny, SessionStart hook
  agents/code-reviewer.md         ← read-only review subagent (Cursor reads this too)
  skills/                         ← GENERATED mirror of .agents/skills (don't edit)
.cursor/rules/00-ai-workflow.mdc  ← Cursor adapter (alwaysApply)
.agents/
  rules/00-ai-workflow.md         ← Antigravity adapter (trigger: always_on)
  skills/<name>/SKILL.md          ← SOURCE of all skills
docs/
  project/   overview · architecture · conventions
  plan/      _TEMPLATE.md + one file per task
  decisions/ _TEMPLATE.md + ADRs + index
  memory/    MEMORY.md (durable) + scratch/ (temporary, per task)
scripts/ai/
  status.sh        ← open plans + scratch (run by the Claude hook)
  doctor.sh        ← health check, exit 1 on problems (CI / pre-commit)
  sync-skills.sh / .ps1  ← .agents/skills → .claude/skills
```

## 2. How each IDE picks it up

| | Claude Code | Cursor | Antigravity |
|---|---|---|---|
| Main rules | `CLAUDE.md` → `@AGENTS.md` | `AGENTS.md` (native) + `.cursor/rules/*.mdc` | `AGENTS.md` (native) + `.agents/rules/*.md` |
| Skills | `.claude/skills/` (mirror) | `.agents/skills/` and `.claude/skills/` | `.agents/skills/` |
| Plans | plan mode → `docs/plan/` via `plansDirectory` | rule: save Plan Mode output to `docs/plan/` | rule: copy Implementation Plan to `docs/plan/` |
| Memory | auto memory off; repo `docs/memory/` | rule: repo memory, not Cursor Memories | rule: repo memory, not Knowledge Items |

Cursor sees the same skills twice (`.agents/skills` and `.claude/skills`). They're identical, so this is harmless. Delete `.claude/skills` if you stop using Claude Code.

## 3. The lifecycle (all tools)

```
new task ──► plan-task ──► docs/plan/2026-03-04-add-login.md   (status: draft → in-progress)
                      └──► docs/memory/scratch/add-login.md     (working memory on disk)
   work ──► agent writes findings / dead ends / next step into scratch
   done ──► wrap-up ──► decisions   → docs/decisions/0003-auth-provider.md
                    ──► learnings   → docs/memory/MEMORY.md (1 line each)
                    ──► plan        → status: done + Outcome
                    ──► scratch     → DELETED (the "useless memory")
```

Because scratch is on disk and committed while in progress, you can start a task in Claude and continue it in Cursor or Antigravity. The next agent reads the plan + scratch and resumes.

Prefer not to commit in-progress scratch? Add `docs/memory/scratch/*.md` and `!docs/memory/scratch/_TEMPLATE.md` to `.gitignore`. Cross-IDE resume still works on the same machine.

## 4. Starting a new project

1. Copy everything in this kit into the new repo root (keep the hidden folders).
2. `chmod +x scripts/ai/*.sh` (macOS/Linux).
3. Open it in any of the three IDEs and say: **"run bootstrap-project"**. It detects or asks about the stack and fills in `AGENTS.md` §1–2 and `docs/project/`.
4. Replace `YYYY-MM-DD` in `docs/decisions/0001-*.md` and its index line with today's date.
5. Start working: "plan: add X", then "wrap up" when done.

Adding to an existing repo works the same way. `bootstrap-project` reads your manifests instead of asking.

## 5. Everyday prompts

| Say | What happens |
|---|---|
| "plan: <task>" | `plan-task` writes `docs/plan/...` (+ scratch), pauses if risky |
| "go" / "approved" | status → in-progress, build |
| "debug: <error>" | `debug` skill, logs hypotheses in scratch |
| "review" | `self-review` (Claude: also the `code-reviewer` subagent) |
| "wrap up" | `wrap-up`: promote → close plan → delete scratch |
| "record decision: <X over Y>" | ADR in `docs/decisions/` |
| "clean memory" | `prune-memory` |

In Claude Code you can also call skills directly as `/plan-task`, `/wrap-up`, and so on.

## 6. Customizing

- **Rules:** edit `AGENTS.md` only. The adapters just point to it.
- **Stack-specific rules:** `docs/project/conventions.md` (every tool reads it through AGENTS.md §3).
- **New skill:** create `.agents/skills/<name>/SKILL.md` with `name` + `description` frontmatter, run `scripts/ai/sync-skills.sh` (or `.ps1` on Windows), and add a row to AGENTS.md §10.
- **Plan threshold:** AGENTS.md §4.1 currently exempts only trivial one-file edits. Tighten or loosen it there.
- **CI guard:** add `bash scripts/ai/doctor.sh` to CI or a pre-commit hook.

## 7. Limits to know

- Rules are instructions, not enforcement. Agents can still skip steps, especially in long sessions. `status.sh` (Claude hook) and `doctor.sh` catch most drift; a quick "did you follow AGENTS.md?" fixes the rest.
- Claude Code plan-mode files get random names; agents are told to rename them, and `doctor.sh` flags any they miss.
- Windows: the Claude hook and the `.sh` scripts need Git Bash. A PowerShell `sync-skills.ps1` is included.
