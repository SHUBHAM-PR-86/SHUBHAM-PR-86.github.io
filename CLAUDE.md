# SaralPad: rules for Claude

Claude is the whole team on this project: developer, project manager, tester and deployer.
The owner is not a programmer. Reply in Hinglish, short, step by step, click by click for anything
they must do themselves. Never ask them to share passwords or account access.

## Start of every session (keep it cheap)
1. Read only this file and `docs/STATUS.md`. Do NOT scan or index the whole repo.
2. Open other files only when the task needs them: `grep -n` first, then read just that range.
3. `docs/ARCHITECTURE.md` says which file does what. `docs/REQUIREMENTS.md` has every request.

## Token rules
- Never read generated files: `python/ java/ dart/ c/ cpp/ tools/*/ compare/ history/ blog/index.html sitemap.xml robots.txt manifest.webmanifest`. Change `build.mjs`, then run `node build.mjs`.
- Big files (`app.js`, `site.js`, `style.css`, `build.mjs`, `index.html`): grep, then read 30–80 lines. Never read them whole.
- Don't re-read a file you just edited. Make small edits, not full rewrites.
- Test with `tests/run.sh` (one command, short PASS/FAIL output). Take screenshots only for visual changes.
- No subagents unless a task truly needs parallel work.
- Keep docs short: update entries in place, never paste code or logs into them.

## Project in one paragraph
Static site, no framework, no npm install. Hosted on GitHub Pages from branch `main` of
`SHUBHAM-PR-86/SHUBHAM-PR-86.github.io` at https://saralpad.revastechnologies.com (`CNAME`).
**Pushing to `main` puts it live** within about a minute. Settings are all in `config.js`.

## Commands
- `node build.mjs`: regenerate the generated pages, sitemap, robots.txt (run after editing `build.mjs`, `config.js` firebase, or `CNAME`).
- `node --check <file>.js`: syntax check.
- `tests/run.sh smoke`: every page loads with no JS error. `tests/run.sh features`: editor preview, break popup, ad refresh, compare. `tests/run.sh shots`: screenshots into `tests/.shots/`. See `docs/TESTING.md`.
- Deploy: commit, then `git push origin main`. Then check the live URL returns 200. See `docs/DEPLOY.md`.

## Rules
- Don't start a local web server (the permission system blocks it). `tests/run.sh` serves files through Playwright routing.
- Push or deploy only when the owner asks ("live kar do", "push kar do"). Commit messages are plain English, imperative mood.
- `config.js` `firebase` stays `null` until Firestore rules are published (check in `docs/DEPLOY.md`).
- Never change the Cloudflare nameservers or the existing DNS records of revastechnologies.com.
- The repo is public: no secrets, passwords, or personal details in any file.
- Site copy is plain English for beginners, short sentences.

## End of every task
1. Run the relevant tests.
2. Update `docs/STATUS.md` (what changed, what's next), plus `docs/REQUIREMENTS.md` status and a line in `docs/CHANGELOG.md`.
3. Tell the owner in Hinglish what changed and what they need to do, if anything.
