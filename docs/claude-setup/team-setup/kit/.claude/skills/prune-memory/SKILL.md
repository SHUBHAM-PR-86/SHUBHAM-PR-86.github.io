---
name: prune-memory
description: Clean up the repo's AI memory. Remove stale, duplicate, or wrong lines from docs/memory/MEMORY.md, move decision-like entries into ADRs, and find orphaned scratch files. Use when MEMORY.md passes ~150 lines, when memory contradicts the code, or when the user asks to clean memory.
---

# Prune memory

## 1. MEMORY.md
For every line, check it against the current code and docs:
- **Still true and useful** → keep (tighten the wording if it's long).
- **Wrong or obsolete** (the code changed, the dependency was removed) → delete.
- **Duplicate or near-duplicate** → merge into one line.
- **Actually a decision with alternatives** → move to an ADR via `record-decision`, then delete the line.
- **Really project documentation** (structure, commands) → move to `docs/project/` or AGENTS.md, then delete.
Target: under ~150 lines, grouped under the existing headings.

## 2. Scratch files
List `docs/memory/scratch/*.md` (ignore `_TEMPLATE.md`). For each:
- Its plan is `in-progress` → leave it.
- Its plan is `done`/`abandoned`, or there is no matching plan → it's an orphan. Promote anything valuable (as in `wrap-up`), then delete it. If unsure whether work is still ongoing, ask the user.

## 3. Plans
Any plan stuck in `in-progress` or `draft` for a long time: ask the user whether it's done, abandoned, or still active, and set the status accordingly.

## 4. Report
Summarize: lines removed, merged, and moved, and the files deleted. If `scripts/ai/doctor.sh` exists, run it and include the result.
