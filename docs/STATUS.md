# Status

_Last updated: 2026-12-16_

## Live
https://saralpad.revastechnologies.com, from branch `main`. Accounts and blog are OFF (`config.js` firebase is `null`).

## Waiting on the owner (guide them click by click when they come back)
1. **Firebase rules + index**: steps in `docs/DEPLOY.md` → Firebase. When the check there says the rules are live, switch Firebase on in `config.js`, build, test, push.
2. **Analytics IDs**: postponed by the owner. GA4 ID `G-YNEBX23MC7` is ready to use.
3. **Adsterra**: create a separate unit for each slot, plus a 160x600 unit for the side slot; put the keys in `config.js`.

## Later
- AI feature (#17): on hold.
- Pro subscription.

## Watch
- Ad auto-refresh is on (`ads.refresh`). If Adsterra complains, set `refresh: false`.
- The break popup shows at most every 5 minutes (`ads.popup.every`). Raise it if visitors find it too frequent.

## Last session (2026-12-16)
Adjustable output panel, break popup, ad auto-refresh, compare word highlights, docs and tests. All tests pass.
