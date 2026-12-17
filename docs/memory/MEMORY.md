# Project memory

Durable facts every agent needs. One line per entry, newest first within a section, dated.
Keep it under ~150 lines; run the `prune-memory` skill when it grows. Decisions with alternatives go to `docs/decisions/`, not here.
Never store secrets or personal data here.

## Conventions
<!-- - YYYY-MM-DD: API errors always return { code, message }; never throw raw strings. -->

## Gotchas
- 2026-12-17: A real `alert()` in a test makes `playwright-cli run-code` stop with no output; check permissions instead.
- 2026-12-17: Set an iframe's `srcdoc` only after it is laid out (`void el.offsetHeight`), or its page starts with no size.
- 2026-12-17: Ad networks give no ads to the automated browser; test with the fake network in `tests/features.js`.
- 2026-12-11: The HTML preview keeps empty `<p>`; they act as spacers in the owner's pages.
<!-- - YYYY-MM-DD: iOS simulator needs `pod install` again after adding any native plugin. -->

## Environment & setup
- 2026-12-11: DNS is on Cloudflare, not Hostinger. Company email depends on it: never touch other records.
<!-- - YYYY-MM-DD: Local DB runs via `docker compose up db` on port 5433 (5432 is taken by system Postgres). -->

## Owner preferences
- 2026-12-17: Client documents and prices live outside this public repo.
- 2026-12-17: Two asks at once: the site must be safe, and ads must keep earning. Say it plainly when they pull apart.
<!-- - YYYY-MM-DD: Prefer small PRs; ask before adding any dependency. -->
