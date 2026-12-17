---
name: team-setup
description: Set up a project so Claude can work on it as the whole team (developer, PM, tester, deployer) without re-indexing on every device. Creates CLAUDE.md, docs/STATUS.md, REQUIREMENTS.md, ARCHITECTURE.md, DEPLOY.md, TESTING.md, CHANGELOG.md, docs/plan/, docs/decisions/ and a tests/ runner. Use when the user says "team setup", "/team-setup", "project setup karo", or a project has no CLAUDE.md and docs/ yet.
---

# Team setup for a project

Goal: everything Claude needs to know lives in the repo, so a new device or session reads two
small files instead of indexing the code. Keep every file short: they are read often.

## Steps
1. If `CLAUDE.md`, `AGENTS.md` or `docs/` already exist, read them and only fill the gaps. Never overwrite the owner's text.
2. Learn the project cheaply: `git log --oneline | head -20`, list the top folder, read README and the
   package/build file. Read source files only as far as needed to write the file map.
3. Ask the owner only what you cannot find: what the product is, where it is live, how it deploys.
4. Install the AI starter kit (the owner's standard): copy `~/.claude/skills/team-setup/kit/` into the repo root
   with `rsync -a --ignore-existing --exclude README.md --exclude .gitignore`, then `chmod +x scripts/ai/*.sh`.
   It brings `AGENTS.md` (one rulebook for Claude, Cursor, Antigravity), `CLAUDE.md` adapter, `.claude/`
   (settings: plans → docs/plan, auto-memory off, secret-read deny, SessionStart status hook; code-reviewer agent;
   skills mirror), `.cursor/rules/`, `.agents/` (rules + skills source), `docs/plan/`, `docs/decisions/`,
   `docs/memory/` (MEMORY.md + scratch/), `docs/project/` (overview, architecture, conventions), `scripts/ai/`.
   If the repo already had a detailed `CLAUDE.md`, move its project content into `AGENTS.md` §1–2 and
   `docs/project/*.md`, and make `CLAUDE.md` the kit adapter (`@AGENTS.md`, `@docs/memory/MEMORY.md`).
5. Fill the kit (what `bootstrap-project` does): `AGENTS.md` §1 (name, type, stack, owner is a founder: Hinglish,
   step by step, AI is the whole team) and §2 (exact commands + files never to read); `docs/project/*.md` from the
   real code; first lines of `docs/memory/MEMORY.md`; fix `YYYY-MM-DD` in `docs/decisions/0001-*`.
6. Also create the owner-facing files: `docs/STATUS.md` (live state, waiting on the owner, later, watch, last
   session), `docs/REQUIREMENTS.md` (✅ / 🟡 / ⏸ / ⏳), `docs/DEPLOY.md`, `docs/TESTING.md`, `docs/CHANGELOG.md`,
   and `tests/run.sh` (lint + tests, one PASS/FAIL line each; `kit/run-flutter-example.sh` is a Flutter example).
7. `.gitignore`: the kit files must be committed so other devices get them. Remove any ignore of `AGENTS.md`,
   `.claude/`, `.cursor/`, `.agents/`, `scratch/`; keep ignored only `.claude/settings.local.json`, `CLAUDE.local.md`,
   `.cursor/plans/`, `.env*`, keys. Then run `bash scripts/ai/sync-skills.sh` and `bash scripts/ai/doctor.sh` (must say All good).
8. If the site is public, keep `docs/`, `tests/`, `AGENTS.md` and `CLAUDE.md` out of search (robots.txt). No secrets or
   personal details in any of these files.
9. Commit only if the owner asks. Tell the owner in Hinglish what was created, in a few lines.
