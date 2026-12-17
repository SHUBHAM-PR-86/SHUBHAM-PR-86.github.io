---
name: plan-task
description: Create the plan file for a new task in docs/plan/ before any code changes. Use at the start of every non-trivial task (feature, bug fix, refactor, migration, setup) and whenever the IDE's plan mode produced a plan that must be saved to the repo.
---

# Plan a task

## 1. Understand
- Restate the goal in one sentence. If an essential detail is missing, ask **one** concise question; otherwise state your assumptions in the plan.
- Read `docs/memory/MEMORY.md`, related `docs/decisions/`, and existing plans in `docs/plan/` (avoid redoing or contradicting past work).
- Inspect the relevant code. Plans must reference real files, not guesses.

## 2. Write the plan file
- Path: `docs/plan/YYYY-MM-DD-<short-kebab-slug>.md` (today's date; slug of 2–5 words, e.g. `2026-03-04-add-push-notifications.md`).
- If the file name already exists, append `-2`. Never overwrite another task's plan.
- Copy the structure of `docs/plan/_TEMPLATE.md` exactly (frontmatter + all sections). Leave a section with "n/a" rather than deleting it.
- Steps: small, ordered, verifiable checkboxes, each naming the files touched.
- Verification: the exact commands or manual checks that prove it works.

## 3. Decide whether to pause
- **Pause for approval** (`status: draft`, show the plan, stop) if the task is large, risky (data, auth, payments, migrations, deletes), ambiguous, or adds a dependency or architecture change.
- Otherwise set `status: in-progress` and continue.
- On approval: set `status: in-progress` and update `updated:`.

## 4. Start working memory
Create `docs/memory/scratch/<same-slug>.md` from `docs/memory/scratch/_TEMPLATE.md`, with a link back to the plan.

## If your IDE's plan mode made the plan
Claude Code plan mode writes randomly named files into `docs/plan/`; Cursor may save to `.cursor/plans/`; Antigravity keeps an Implementation Plan artifact. In every case, make sure the final plan exists at `docs/plan/YYYY-MM-DD-<slug>.md` in the template format, and delete or ignore the tool's copy.
