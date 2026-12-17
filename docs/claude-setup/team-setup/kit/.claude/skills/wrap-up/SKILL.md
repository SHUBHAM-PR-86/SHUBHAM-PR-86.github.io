---
name: wrap-up
description: Finish a task properly. Promote decisions to docs/decisions/ and durable learnings to docs/memory/MEMORY.md, close the plan in docs/plan/, and delete the task's scratch memory. Use when a task is done, or when the user says done / finished / wrap up / close this task.
---

# Wrap up a task

Work through the active plan (`docs/plan/*`, `status: in-progress`) and its scratch file (`docs/memory/scratch/<slug>.md`).

## 1. Verify first
Run the relevant commands from AGENTS.md §2 (tests, lint, build). If something fails, fix it or report it. Don't close a plan on a red build without saying so. For larger changes, run the `self-review` skill (or the `code-reviewer` subagent in Claude Code).

## 2. Triage the scratch file, line by line
For each note, decide exactly one destination:

| It is... | Goes to |
|---|---|
| A choice between alternatives with lasting impact (library, pattern, schema, API shape, trade-off) | New ADR via `record-decision` |
| A fact future work needs (gotcha, quirk, convention, env setup, "X must happen before Y") | One line in `docs/memory/MEMORY.md` under the right heading, with date |
| A change to stack, commands, structure | `AGENTS.md` §1–2 and/or `docs/project/*.md` |
| Progress log, dead ends, temporary hypotheses, command output | **Nothing. Discard.** |

Be strict: most scratch content should be discarded. Check `MEMORY.md` for duplicates or contradictions before adding; update or replace an existing line rather than appending a near-duplicate.

## 3. Close the plan
- Tick the completed steps; mark skipped ones `~~struck~~` with a reason.
- Fill in `## Outcome`: what shipped, deviations from the plan, follow-ups, links to new ADRs.
- Set `status: done` (or `abandoned`, with the reason) and update `updated:`.

## 4. Delete the scratch file
Delete `docs/memory/scratch/<slug>.md`. Never delete another task's scratch file.

## 5. Report to the user
Briefly: what changed, how it was verified (actual results), the ADRs created, the memory lines added, and follow-ups. Mention that the docs changes should be committed with the code.
