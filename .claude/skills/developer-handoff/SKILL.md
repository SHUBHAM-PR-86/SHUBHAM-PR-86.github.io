---
name: developer-handoff
description: Audit and prepare a repository folder to share cleanly with another developer (secret check, junk cleanup, clear README folder map, architecture doc, test status, open tasks, and exact setup/deploy steps). Use when the owner says "developer ko folder share karna hai", "handoff ready karo", or before inviting a collaborator.
---

# Developer Handoff Checklist

Make any developer able to open the folder, understand the architecture in **5 minutes**, run tests, and ship safely without asking the founder basic questions.

## Steps
1. **Security & privacy scan (mandatory):**
   - Check `git status` and tracked files for secrets (`.env`, API private keys, passwords, service-account JSONs) and private client data/prices.
   - Verify `.gitignore` excludes local caches, screenshots, `.playwright-cli/`, `node_modules/`, build temp folders, and `.env*`.
   - Flag anything sensitive immediately — never zip/share secrets.
2. **Clean leftovers:**
   - Remove completed `docs/memory/scratch/*.md` files.
   - Ensure no accidental temp files, debug logs, or unused scratch scripts sit in the repo root.
3. **Verify onboarding docs are current:**
   - `README.md`: what the project is, 30-second **folder tree** (source / generated / config / docs / tests), exact run/build/test/deploy commands, and "do not edit" warnings.
   - `docs/project/architecture.md`: file ownership table, data/storage keys, DB/API schema, auth/permissions, external services.
   - `docs/project/conventions.md`: style, error handling, security & testing rules.
   - `docs/STATUS.md`: what is live, what is local/unpushed, what is waiting on the owner, and known gotchas.
   - `docs/DEPLOY.md`: exact deployment steps and manual console steps (rules, env vars, DNS warnings).
4. **Verify health:**
   - Run `bash scripts/ai/doctor.sh` (if present).
   - Run syntax/lint, build, and tests; report exact PASS/FAIL results honestly.
   - Do **not** claim cloud/live behavior was tested if rules/deploys are still pending.
5. **Summarize for the owner (short, plain language):**
   - What folder/branch to share (and remind to exclude `.git` only if zipping — normally share via GitHub repo/collaborator invite).
   - Exact checklist of what the incoming developer must read first: `README.md` → `AGENTS.md` → `docs/project/architecture.md` → `docs/STATUS.md`.
   - Any manual account/console steps the owner still owns (e.g. Firebase Rules, Adsterra keys, DNS).
