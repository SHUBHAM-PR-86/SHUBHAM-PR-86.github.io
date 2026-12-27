---
title: Browser storage manager, full-webpage output, examples UX, per-user sync isolation and blog Private/Public
status: done
created: 2026-12-27
updated: 2026-12-27
agent: antigravity
scratch: docs/memory/scratch/storage-output-blog-privacy.md
---

# Browser storage manager, full-webpage output, examples UX, per-user sync isolation and blog Private/Public

## Goal
Make SaralPad feel truly royal and safe for everyday coding: prevent silent `localStorage` quota failures, let users maximize code/output into a big clean webpage view, show the selected demo example clearly (plus add a generic multi-section landing demo template — never client data), isolate synced data strictly per signed-in user, and add a clear **Private / Public** choice & manager for blog posts.

## Context
- Owner feedback from live co-testing on 2026-12-27.
- Public repo rule (`AGENTS.md` / `MEMORY.md`): **never** commit the owner's private client HTML or prices. Use a generic placeholder multi-section landing template instead.
- Gaps found during code inspection:
  1. `site.js` `store.set` swallows `QuotaExceededError` with no usage meter, warning, or cleanup action.
  2. `app.js` lacks in-window **Focus Code / Focus Output (full webpage)** toggles and hides no top ads/chrome during maximized viewing.
  3. `lang.js` resets `exSel.selectedIndex = 0` immediately after picking an example, hiding what the user selected.
  4. `projects.js` and `site.js` `history` share the same `localStorage` keys across accounts — signing out as User A and in as User B leaks & syncs User A's data into User B's account! Same for `blog.js` `saral.draft.*`.
  5. `blog.js` only shows `"Draft"` with no clear **Public / Private (only me)** toggle, filter, or one-click switch in **My posts**. (`firestore.rules` already enforces `draft` = strictly owner-only!)

## Approach
1. **Storage quota manager (`site.js`, `projects.js`, `app.js`, `index.html`):**
   - Add `store.usage()` (bytes, quota ~5 MB, pct) + `store.clearKey(k)` + `store.onQuota` toast warning.
   - Show a live storage bar + **"Clear snapshots"** / **"Free up space"** helper in `#dlg-projects`.
   - When `store.set` hits `QuotaExceededError`, warn clearly and auto-trim oldest snapshots only if saving `saral.code` or `saral.projects` fails.
2. **Full-webpage output & customizable big-screen workspace (`app.js`, `index.html`, `style.css`):**
   - Add **Maximize Output / Full Webpage** (`#max-out`) & **Focus Code** (`#max-code`) in-window buttons (with `Escape` to exit, hiding `#ad-top` / `#ad-bottom` / `#live-bar` / console optionally so the webpage fills 100% of the screen cleanly!).
   - Widen splitter drag range (`18%`–`82%`) so users can comfortably make either pane huge.
   - Add quick **Hide/Show Console** button (`#con-hide`) for maximum webpage height without leaving split view.
3. **Examples & generic landing demo template (`lang.js`, `app.js`):**
   - Keep selected example visible in `lang.js` `#examples` dropdown (reset only on Start over / edit or show `"Example: ..."` cleanly).
   - Add a **Landing page (demo)** template in `app.js` `TEMPLATES` with nav `#features`, `#calculator`, `#faq`, cards, responsive CSS, interactive JS — 100% generic placeholder copy (no client data!).
4. **Per-user login-wise data isolation & sync (`site.js`, `projects.js`, `cloud.js`, `blog.js`):**
   - Track `saral.ownerUid`. When a different Google account signs in on the same browser (e.g. A → B), clear the previous user's local synced cache (`saral.projects`, `saral.project`, `saral.history`, `saral.projects.del`, `saral.history.del`, `saral.draft.*`) **before** pulling User B's cloud data — zero cross-account leak!
   - When signing out, keep guest session clean (optional: clear account-linked local cache on explicit sign-out after sync, or switch seamlessly by `ownerUid`!). Storing per-`uid` keys (`saral.u.<uid>.*`) or tracking `ownerUid` — wait: **`ownerUid` guard + per-`uid` backup/reset on switch** is minimal and preserves anonymous guest work seamlessly!
   - Scope `blog.js` drafts by `S.user.uid`.
5. **Blog Private / Public toggle (`blog.js`, `style.css`):**
   - Map `status: 'draft'` → **Private (only me)**, `'published'` → **Public** in UI (100% compatible with existing `firestore.rules` and `build.mjs` static pages!).
   - In editor: explicit **Visibility** selector (`Private — only me` / `Public — everyone & search`).
   - In **My posts**: clear `Private` / `Public` badge, filter pills (`All` / `Public` / `Private`), and one-click **Make Public / Make Private** button right on each post card!

## Steps
- [x] 1. Add `store.usage()`, quota error event & auto-trim safety to `site.js`.
- [x] 2. Add storage meter & Free-up-space button in `index.html` + `projects.js`.
- [x] 3. Add Focus Output / Full Webpage + Focus Code + wider splitter (`18–82%`) in `index.html`, `app.js`, `style.css`.
- [x] 4. Keep selected example label in `lang.js` and add generic **Landing page** template in `app.js`.
- [x] 5. Add per-user `ownerUid` isolation in `cloud.js` / `site.js` / `projects.js` so accounts never leak data on shared browsers.
- [x] 6. Add **Private / Public** selector, badges, filter pills, one-click toggle & uid-scoped drafts in `blog.js` + `style.css`.
- [x] 7. Add full 6-case tests (with/without data, success/fail, right/wrong data) in `tests/features.js` + run `smoke`, `features`, and inspect live visible window + screenshots!

## Risks / open questions
- **Public repo safety:** Do not include any private client HTML or prices anywhere in the repo.
- **Data loss prevention:** On account switch (`A → B`), never wipe unsynced guest work silently if `A` was never signed in (`ownerUid` was empty — merge guest work into first sign-in only, isolate between two distinct UIDs!).
- **Firestore rules:** No schema change needed for blog `Private`/`Public` (`draft` is already strictly private in `firestore.rules`!).

## Verification
- `node --check` on all edited JS files
- `node build.mjs`
- `tests/run.sh smoke`
- `tests/run.sh features` (6-case matrix for storage, focus/full-webpage, examples, user isolation, blog Private/Public)
- Visible headed walkthrough + screenshot check

## Changes
<!-- Log scope changes made after approval -->

## Outcome
Shipped all 5 Round 5 upgrades: browser storage meter (`store.usage()`, quota warning, auto-trim snapshots, Clear snapshots button in Projects), in-window **Expand Output / Focus Code** modes (`#max-out`, `#focus-code`, Escape to exit), generic **Landing page** demo template (no client data committed) + persistent `#examples` selection in `lang.js`, per-user `saral.ownerUid` data isolation across account switches, and blog **Private / Public** visibility selector, badges, filter pills, one-click toggle & uid-scoped drafts. `node --check`, `node build.mjs`, `tests/run.sh smoke` (15/15) and `tests/run.sh features` (all ~70 checks) pass with 0 page errors. Live Firebase testing pending push + publishing `firestore.rules`.
