# Status

_Last updated: 2026-12-27_

## Live
https://saralpad.revastechnologies.com, from branch `main` (pushed at `52e538a`). Accounts (Google sign-in), cloud sync and the blog are ON since 2026-12-17.

## Ready to push (local changes, not pushed yet)
1. **Ads optimization + GA4 ON:** GA4 `G-YNEBX23MC7` enabled, `ads.refresh` turned `false` (safer CPM & AdSense-ready), `ads.native` slot added, `ad_loaded`/`ad_blocked` tracking, `?adpreview` duplicate-key warning, `skipScriptsOn` for blog authoring. Plan: `docs/plan/2026-12-27-ads-optimization.md`.
2. **Live Share & Sync (`?s=<id>`):** Share dialog (Quick `#z=` link + Live Share with `view`, `approved` per-person request/approve, `edit` modes), live sync bar, `cloud.js` Firestore API, `firestore.rules`, `privacy.html` updated, ADR 0004. Plan: `docs/plan/2026-12-27-live-share-sync.md`.
3. **Storage, Full-Webpage Output, Examples, Per-User Sync & Blog Private/Public:** storage usage meter + quota handling, Expand Output / Focus Code modes, in-page `#link` preview fix, generic Landing page demo template, persistent `#examples` selection, `saral.ownerUid` account isolation, and blog Private/Public toggle + filter pills. Plan: `docs/plan/2026-12-27-storage-output-blog-privacy.md`.
4. **Architecture & Developer Handoff:** `project-architecture` & `developer-handoff` skills installed (`.agents/skills/` + `.claude/skills/`), ADR 0005, refreshed `README.md` folder tree & `docs/project/architecture.md`.

## Waiting on the owner (guide them click by click when they come back)
1. **Publish `firestore.rules`** in Firebase Console after pushing Live Share (no Firebase CLI installed; see `docs/DEPLOY.md`).
2. **Adsterra dashboard:** create separate Banner units per slot (`top`, `top2`, `bottom`, `content`, `side` 160×600, `popup`) so keys are not duplicated, and optionally add a **Native Banner** (`config.js` `ads.native`). Never enable Popunder or Direct Link.
3. **Microsoft Clarity ID** (optional, GA4 is already ON).

## Later
- Publish 10–15 original coding tutorials on `/blog/` to prepare for Google AdSense upgrade.
- AI feature (#17): on hold.
- Pro subscription.

## Watch
- The hourly "Blog pages" Action (`.github/workflows/blog.yml`) commits to `main`. Pull before working.
- Ad auto-refresh is OFF (`ads.refresh: false`) to protect CPM and stay AdSense-ready.
- The break popup shows at most every 5 minutes (`ads.popup.every`). Turn off (`slots.popup: []`) before applying to AdSense.

## Last session (2026-12-27)
Audited Adsterra & turned on GA4 (`G-YNEBX23MC7`), built Live Share & Sync (`?s=<id>`), fixed in-page `#link` preview bug & URL param stripping from live co-testing, and shipped Round 5 (storage manager, Expand Output / Focus Code, generic Landing page template, persistent `#examples` selector, per-user sync isolation, blog Private/Public toggle). All smoke (15/15) and feature tests (~70 checks) pass with 0 page errors. Ready to push live + publish `firestore.rules`.
