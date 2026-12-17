# Status

_Last updated: 2026-12-17_

## Live
https://saralpad.revastechnologies.com, from branch `main`. Accounts (Google sign-in), cloud sync and the blog are ON since 2026-12-17.

## Waiting on the owner (guide them click by click when they come back)
1. **Decide on the sandbox changes** left uncommitted in the main folder on 2026-12-16 night (ads and previews in `sandbox="allow-scripts"` iframes, page-level ad scripts banned). Good parts: break dialog built without innerHTML, focus handling, HTTPS check. Problems: preview loses `alert()`, forms and new tabs; ad clicks cannot open the advertiser page and Adsterra may not serve inside an opaque-origin frame. Not pushed until the owner decides.
2. **Analytics IDs**: postponed by the owner. GA4 ID `G-YNEBX23MC7` is ready to use.
3. **Adsterra**: create a separate unit for each slot, plus a 160x600 unit for the side slot; put the keys in `config.js`.

## Later
- AI feature (#17): on hold.
- Pro subscription.

## Watch
- Ad auto-refresh is on (`ads.refresh`). If Adsterra complains, set `refresh: false`.
- The break popup shows at most every 5 minutes (`ads.popup.every`). Raise it if visitors find it too frequent.

## Last session (2026-12-17)
Firestore rules and index published by the owner; Firebase switched on; blog checked against real Firestore.

## Session before (2026-12-16)
Adjustable output panel, break popup, ad auto-refresh, compare word highlights, docs and tests. All tests pass.
