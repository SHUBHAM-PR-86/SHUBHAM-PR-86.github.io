---
name: self-review
description: Review your own change before declaring it done. Checks it against the plan for correctness, security, tests, scope, and leftovers. Use before wrap-up on any code change, or when the user asks for a review of the current changes.
---

# Self-review

1. Re-read the active plan's Goal and Steps in `docs/plan/`.
2. Look at the full diff (`git diff`, `git diff --staged`, `git status` for new files).
3. Check each item and fix what fails:

- [ ] **Goal met:** every plan step done or explicitly skipped with a reason
- [ ] **Edge cases:** empty/null input, errors, timeouts, offline (mobile), concurrency, large input
- [ ] **Security:** no secrets; input validated; authz checked; no injection (SQL, shell, HTML)
- [ ] **Tests:** behaviour changes covered; tests actually run and pass
- [ ] **Scope:** nothing outside the plan; no unapproved new dependencies
- [ ] **Conventions:** matches `docs/project/conventions.md` and the surrounding code
- [ ] **Leftovers:** no debug prints, commented-out code, stray files, or unexplained TODOs
- [ ] **Docs:** README/API docs updated if behaviour or setup changed

4. Report honestly: what you fixed, and what remains (with reasons). For large or risky changes, also get an independent review (`code-reviewer` subagent in Claude Code, or a fresh chat in another IDE).
