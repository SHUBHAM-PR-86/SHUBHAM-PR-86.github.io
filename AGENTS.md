# AGENTS.md

Single source of truth for every AI coding agent in this repo (Claude Code, Cursor, Antigravity, and any other tool that reads AGENTS.md).
Tool-specific files (`CLAUDE.md`, `.cursor/rules/`, `.agents/rules/`) only point here. **Change rules in this file, not in the adapters.**

---

## 1. Project

- **Name:** SaralPad, https://saralpad.revastechnologies.com
- **Type:** web (static site), free online code editor and developer tools
- **Stack:** plain HTML/CSS/JS, no framework, no npm install; `build.mjs` (Node) generates pages, one per blog post too; CodeMirror from cdnjs; Firebase (Google sign-in, Firestore); GitHub Pages from branch `main`
- **Owner:** a founder, not a programmer. Reply in Hinglish, short, step by step, click by click for anything they do themselves. The AI is the whole team: developer, project manager, tester, deployer. Never ask for passwords or account access.
- **Details:** `docs/STATUS.md` (state and queue, read every session), `docs/REQUIREMENTS.md`, `docs/project/*.md`, `docs/DEPLOY.md`, `docs/TESTING.md`

### Project rules
- **Pushing to `main` puts the site live.** Push only when the owner asks ("live kar do", "push kar do"). Commit messages: plain English, imperative (this overrides §8).
- The repo is public: no secrets, passwords, personal details or client data in any file, tests included.
- Never change the Cloudflare nameservers or existing DNS records of revastechnologies.com.
- Site copy is plain English for beginners, short sentences.
- Don't start a local web server; `tests/run.sh` serves the files through Playwright routing.

### Token rules
- Start with `docs/memory/MEMORY.md` and `docs/STATUS.md` only. No repo scan: `grep -n`, then read 30–80 lines.
- Never read generated files: `python/ java/ dart/ c/ cpp/ tools/*/ compare/ history/ blog/ 404.html llms.txt sitemap.xml robots.txt manifest.webmanifest`. Edit `build.mjs`, then build.
- Never read whole: `app.js site.js compare.js style.css build.mjs index.html`.
- Small edits; no re-reading after an edit; screenshots only for visual changes; no subagents unless work is truly parallel.

## 2. Commands

| Task | Command |
|---|---|
| Install | none (tests need `playwright-cli`) |
| Build generated pages | `node build.mjs` (after editing `build.mjs`, `CNAME` or the firebase block in `config.js`) |
| Syntax check | `node --check <file>.js` |
| Test: every page loads | `tests/run.sh smoke` (15 s) |
| Test: features | `tests/run.sh features` (about 2 min) |
| Screenshots | `tests/run.sh shots` → `tests/.shots/` |
| Deploy | `git push origin main`, then check the live URL (`docs/DEPLOY.md`) |
| Kit health | `bash scripts/ai/doctor.sh` |

---

## 3. Session start (every session, every tool)

1. Read `docs/memory/MEMORY.md` (durable project memory) and `docs/STATUS.md` (current state and queue).
2. Check active work: plans in `docs/plan/` with `status: in-progress` or `approved`, and files in `docs/memory/scratch/`. If the request continues one of them, read that plan and its scratch file before doing anything.
3. Read `docs/project/conventions.md` before writing code.
4. If §1 still says TBD, tell the user and suggest the `bootstrap-project` skill.

---

## 4. Task workflow: Plan → Build → Wrap-up

### 4.1 Plan (before any code change)

- Every task beyond a trivial edit (one obvious change in one file) gets a plan file **before** code changes:
  `docs/plan/YYYY-MM-DD-<short-slug>.md`, built from `docs/plan/_TEMPLATE.md`. Use the `plan-task` skill.
- **Plans live only in `docs/plan/`.** Never leave a plan only in chat, in the IDE's private plan store (`.cursor/plans/`, `~/.claude/plans/`, Antigravity's `implementation_plan.md` artifact), or anywhere else. If your tool's plan mode produced a plan elsewhere, copy it into `docs/plan/` in the template format.
- One task = one plan file. Never overwrite another task's plan. If scope changes mid-task, update the same plan and add a line to its `Changes` log.
- Risky, large, or ambiguous task → write the plan, set `status: draft`, show it, **wait for approval**. Small and clear → set `status: in-progress` and continue.

### 4.2 Build

- Create `docs/memory/scratch/<same-slug>.md` from `docs/memory/scratch/_TEMPLATE.md`.
- Write working memory there **as you go**: findings, dead ends, commands that worked, open questions, next step. This is your disk memory. Write to it rather than relying on chat context, so work survives context resets and switching IDEs.
- Tick plan steps as they finish. Stay inside the plan's scope; log any deviation in the plan's `Changes` section.

### 4.3 Wrap-up (task finished: use the `wrap-up` skill)

1. Real decisions (a choice between alternatives with lasting impact) → `docs/decisions/NNNN-<slug>.md` + index line in `docs/decisions/README.md`.
2. Durable learnings (gotchas, conventions, environment quirks) → one line each in `docs/memory/MEMORY.md`.
3. Project facts that changed (stack, commands, structure) → update §1–2 here and `docs/project/`.
4. Plan → `status: done`, fill in `Outcome`. Update `docs/STATUS.md`, `docs/REQUIREMENTS.md` and `docs/CHANGELOG.md`.
5. **Delete** `docs/memory/scratch/<slug>.md`. Anything not promoted in steps 1–3 is disposable.
6. Run the verification commands from §2 and report results honestly.

---

## 5. Memory rules

| What | Where | Lifetime |
|---|---|---|
| Plan for a task | `docs/plan/YYYY-MM-DD-slug.md` | Permanent (history) |
| Working notes during a task | `docs/memory/scratch/slug.md` | Deleted at wrap-up |
| Architectural / technical decisions | `docs/decisions/NNNN-slug.md` | Permanent |
| Durable gotchas, conventions, quirks | `docs/memory/MEMORY.md` | Permanent, pruned |
| What the project is / how it's built | `docs/project/*.md` | Permanent, kept current |

- Never store: secrets, tokens, credentials, personal data, raw logs, long code dumps, chat transcripts.
- `MEMORY.md` stays under ~150 lines. If it grows past that, run the `prune-memory` skill.
- Rule of thumb: if you'd need it after a context reset or in another IDE, write it to disk now.
- Tool-private memory (Claude auto memory, Cursor memories, Antigravity knowledge items) is **not** the record. Repo files are.

---

## 6. Engineering rules (stack-agnostic)

- Read before writing. Follow the existing patterns, naming, and folder structure. `docs/project/conventions.md` overrides general habits.
- Make the smallest change that solves the problem. No drive-by refactors or reformatting of untouched code.
- Never invent APIs, config keys, CLI flags, or package versions. Check the code or official docs; say so when unsure.
- No new dependency, framework, service, or architectural pattern without a decision record and user approval.
- Behaviour change → add or update tests. Run the relevant tests before saying something works. Never claim something was tested if it wasn't run.
- **Mandatory feature test matrix (every new feature, always):** test live in the browser / real flow across all 6 cases — **with data**, **without data** (empty/null/signed-out), **success scenarios**, **fail scenarios** (network/permission/missing/404 errors), **right data** (valid inputs/modes), and **wrong data** (invalid IDs, malformed/oversized input, XSS/injection, unauthorized actions). Report honestly if live backend/deploy testing is still blocked.
- Handle errors explicitly; no silent catch-and-ignore.
- Security: no secrets in code, logs, or docs; validate input at boundaries; least privilege.
- Don't hand-edit generated files, lockfiles, or vendored code.

## 7. Safety: ask first

Ask the user before: deleting files (except your own scratch file), destructive git (`push --force`, `reset --hard`, rewriting shared history), running migrations against non-local databases, installing global tools, or touching production, deployment, or credentials.
Never read, print, or commit `.env` files, keys, or other secrets.

## 8. Git

- Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- Don't commit or push unless the user asks.
- Commit plan, decision, and memory docs together with the code they describe.

## 9. Definition of done

- [ ] Works, verified with the §2 commands that apply (test / lint / build) and the 6-case feature test matrix (with/without data, success/fail, right/wrong data)
- [ ] Plan updated: `status: done`, `Outcome` filled
- [ ] Decisions and durable memory promoted; scratch file deleted
- [ ] Reply to the user: what changed, how it was verified, any follow-ups

## 10. Skills

Canonical location: `.agents/skills/` (mirrored to `.claude/skills/` by `scripts/ai/sync-skills.sh`).

| Skill | Use when |
|---|---|
| `bootstrap-project` | New repo or §1 says TBD: detect or choose the stack, fill in project docs |
| `plan-task` | Any new non-trivial task |
| `wrap-up` | Task finished: promote memory, close plan, delete scratch |
| `record-decision` | A technical choice between alternatives was made |
| `prune-memory` | `MEMORY.md` too long, stale, or contradictory |
| `debug` | Bug, failing test, or unexpected behaviour |
| `self-review` | Before declaring any code change done |
| `project-architecture` | Designing, auditing, or safely reorganizing folder structure by tech stack |
| `developer-handoff` | Preparing a clean, verified repository folder to share with another developer |
