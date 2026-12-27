# Project memory

Durable facts every agent needs. One line per entry, newest first within a section, dated.
Keep it under ~150 lines; run the `prune-memory` skill when it grows. Decisions with alternatives go to `docs/decisions/`, not here.
Never store secrets or personal data here.

## Conventions
<!-- - YYYY-MM-DD: API errors always return { code, message }; never throw raw strings. -->

## Gotchas
- 2026-12-27: Long `#z=` URLs caused Adsterra nginx `414 Request-URI Too Large` inside ad iframes; `<meta name="referrer" content="strict-origin-when-cross-origin">` strips hashes/query from cross-origin ad requests, and `app.js` clears long `#z=` after decode.
- 2026-12-27: `saral.ownerUid` isolates local synced data across Google account switches on a shared browser (`site.js` `isolateUser`).
- 2026-12-27: Clicking `<a href="#...">` inside a `srcdoc` iframe navigates the frame to the parent URL (loading SaralPad inside itself); `app.js` `HOOK` intercepts `#` links and scrolls inside the frame.
- 2026-12-27: No Firebase CLI installed here; `firestore.rules` changes must be pasted and published in Firebase Console.
- 2026-12-27: Reusing the same Adsterra zone key on simultaneous slots causes conflicts and lower CPM; `?adpreview` warns on duplicates.
- 2026-12-18: A push made by a GitHub Action does not start a Pages build; the job must call the Pages builds API.
- 2026-12-18: `page.request` in tests skips the routing; fetch a raw file with `page.evaluate(() => fetch(...))`.
- 2026-12-18: Tests cannot reach Firestore. Blog paint paths are tested by routing `/cloud.js` to a stand-in.
- 2026-12-18: The hourly Action commits to `main`: pull before working.
- 2026-12-17: A real `alert()` in a test makes `playwright-cli run-code` stop with no output; check permissions instead.
- 2026-12-17: Set an iframe's `srcdoc` only after it is laid out (`void el.offsetHeight`), or its page starts with no size.
- 2026-12-17: Ad networks give no ads to the automated browser; test with the fake network in `tests/features.js`.
- 2026-12-11: The HTML preview keeps empty `<p>`; they act as spacers in the owner's pages.
<!-- - YYYY-MM-DD: iOS simulator needs `pod install` again after adding any native plugin. -->

## Environment & setup
- 2026-12-11: DNS is on Cloudflare, not Hostinger. Company email depends on it: never touch other records.
<!-- - YYYY-MM-DD: Local DB runs via `docker compose up db` on port 5433 (5432 is taken by system Postgres). -->

## Owner preferences
- 2026-12-27: Before building a new product or AI feature, check proven open-source reference repos/patterns first (e.g., `ashishpatel26/500-AI-Agents-Projects` for AI agents).
- 2026-12-27: Always test every new feature live across 6 cases: with data, without data, success, fail, right data, and wrong data.
- 2026-12-18: The owner pastes posts as plain text from other apps; `blog-md.js` `tidy()` repairs headings and tables.
- 2026-12-17: Client documents and prices live outside this public repo.
- 2026-12-17: Two asks at once: the site must be safe, and ads must keep earning. Say it plainly when they pull apart.
<!-- - YYYY-MM-DD: Prefer small PRs; ask before adding any dependency. -->
