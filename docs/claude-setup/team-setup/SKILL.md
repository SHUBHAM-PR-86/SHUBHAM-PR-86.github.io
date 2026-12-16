---
name: team-setup
description: Set up a project so Claude can work on it as the whole team (developer, PM, tester, deployer) without re-indexing on every device. Creates CLAUDE.md, docs/STATUS.md, REQUIREMENTS.md, ARCHITECTURE.md, DEPLOY.md, TESTING.md, CHANGELOG.md and a tests/ runner. Use when the user says "team setup", "/team-setup", "project setup karo", or a project has no CLAUDE.md and docs/ yet.
---

# Team setup for a project

Goal: everything Claude needs to know lives in the repo, so a new device or session reads two
small files instead of indexing the code. Keep every file short: they are read often.

## Steps
1. If `CLAUDE.md` or `docs/` already exist, read them and only fill the gaps. Never overwrite the owner's text.
2. Learn the project cheaply: `git log --oneline | head -20`, list the top folder, read README and the
   package/build file. Read source files only as far as needed to write the file map.
3. Ask the owner only what you cannot find: what the product is, where it is live, how it deploys.
4. Create:
   - `CLAUDE.md` (under ~60 lines): role (whole team), owner's language and style, start-of-session
     routine (read CLAUDE.md + docs/STATUS.md only), token rules (generated files to never read, big
     files to grep), project in one paragraph (stack, hosting, what "push" does), commands (build,
     test, deploy), rules (what needs owner approval, what never to touch), end-of-task routine.
   - `docs/STATUS.md`: live state, waiting on the owner, later, things to watch, last session.
   - `docs/REQUIREMENTS.md`: every request so far with ✅ / 🟡 / ⏸ / ⏳ status.
   - `docs/ARCHITECTURE.md`: table of files you edit and what each does; generated files; data/storage.
   - `docs/DEPLOY.md`: exact steps to go live, domain/DNS, accounts and services, pending owner steps.
   - `docs/TESTING.md` + a one-command test runner in `tests/` with short PASS/FAIL output.
   - `docs/CHANGELOG.md`: newest first, one line per change.
5. If the site is public, keep `docs/`, `tests/` and `CLAUDE.md` out of search (robots.txt) and put
   no secrets or personal details in them.
6. Commit only if the owner asks. Tell the owner in Hinglish what was created, in a few lines.
