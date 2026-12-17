---
id: 0001
title: Use repo files as the single AI memory and planning record
status: accepted
date: 2026-12-17
related-plan: n/a
---

# 0001. Use repo files as the single AI memory and planning record

## Context
This project is worked on with several AI tools (Claude Code, Cursor, Antigravity). Each keeps plans and memory in its own private place (`~/.claude/plans`, Claude auto memory, `.cursor/plans`, Cursor Memories, Antigravity artifacts and knowledge items). Context is lost when switching tools or machines, and nothing is reviewable in git.

## Options considered
1. **Each tool's built-in memory and plans**: zero setup, but siloed per tool, invisible in git, and lost across tools.
2. **External memory service (MCP server, vector DB)**: powerful, but adds infrastructure and isn't portable to every IDE.
3. **Plain Markdown in the repo, one shared rulebook (AGENTS.md)**: works in every tool, versioned and reviewable; relies on agents following the rules.

## Decision
We use option 3: `AGENTS.md` is the shared rulebook, plans go in `docs/plan/`, working memory in `docs/memory/scratch/` (deleted at wrap-up), durable memory in `docs/memory/MEMORY.md`, and decisions in `docs/decisions/`.

## Consequences
- **Positive:** any tool or person can pick up work; history is in git; memory stays small through pruning.
- **Negative / costs:** agents must be reminded to follow the workflow; skills are mirrored in two folders (`.agents/skills` and `.claude/skills`).
- **Follow-ups:** run `scripts/ai/doctor.sh` in CI or before commits to catch orphaned scratch and out-of-sync skills.
