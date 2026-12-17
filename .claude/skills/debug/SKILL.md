---
name: debug
description: Systematic debugging. Reproduce, isolate, find the root cause, fix minimally, and prevent regression. Use for bugs, crashes, failing tests, build errors, flaky behaviour, or "it works locally but not in X".
---

# Debug

Log progress in the task's scratch file (`docs/memory/scratch/<slug>.md`) as you go: hypotheses, what you tried, results. Create a plan first via `plan-task` if this is a new task.

1. **Reproduce.** Get the exact error, stack trace, and steps. Make it fail on demand (a failing test is best). If you can't reproduce it, gather more evidence before changing code.
2. **Isolate.** Narrow down where it happens: recent changes (`git log -p`, `git bisect`), inputs, environment (OS, device, versions, env vars), and boundaries between components.
3. **Hypothesize → test.** List the likely causes, most probable first. Test one at a time with logs, breakpoints, or a minimal case. Record each result in scratch.
4. **Confirm the root cause.** Explain *why* it fails, not only where. Don't patch symptoms.
5. **Fix minimally.** Make the smallest change that addresses the root cause. No unrelated cleanup.
6. **Prevent regression.** Add or adjust a test that fails before the fix and passes after. Run the full relevant test suite.
7. **Capture.** If the cause was non-obvious (environment quirk, library gotcha), it's a candidate for `MEMORY.md` at wrap-up.

Never claim it's fixed without re-running the reproduction.
