# Status

_Last updated: 2026-12-27_

## Live
https://saralpad.revastechnologies.com, from branch `main` (pushed live 2026-12-27). Accounts (Google sign-in), cloud sync, Live Share (`?s=<id>` with `firestore.rules` published & verified), blog (Private/Public), GA4 (`G-YNEBX23MC7`), and Adsterra (`top`, `top2`, `bottom`, `content`, `side` 160×600, `popup`, `native`) are ALL ON.

## Waiting on the owner (optional)
1. **Adsterra domain:** green **ADD WEBSITE** button in Adsterra dashboard → add `saralpad.revastechnologies.com` (optional/recommended since only `shubham-pr-86.github.io` is currently listed).
2. **Microsoft Clarity ID** (optional, GA4 is already ON).

## Later
- Publish 10–15 original coding tutorials on `/blog/` to prepare for Google AdSense upgrade.
- AI feature (#17): on hold.
- Pro subscription.

## Watch
- The hourly "Blog pages" Action (`.github/workflows/blog.yml`) commits to `main`. Pull before working.
- Ad auto-refresh is OFF (`ads.refresh: false`) to protect CPM and stay AdSense-ready.
- The break popup shows at most every 5 minutes (`ads.popup.every`). Turn off (`slots.popup: []`) before applying to AdSense.

## Last session (2026-12-27)
Shipped and pushed live (`ae8f871` + Adsterra `side` 160×600 & `native` keys): GA4 ON, Live Share & Sync (`?s=<id>`, `firestore.rules` live & verified), storage manager, Expand Output / Focus Code, generic Landing page template, `#link` preview fix, responsive header fix (360–1280px), per-user sync isolation, blog Private/Public toggle, ADR 0004/0005, and reusable `project-architecture`/`developer-handoff` skills.
