# Status

_Last updated: 2026-12-18_

## Live
https://saralpad.revastechnologies.com, from branch `main`. Accounts (Google sign-in), cloud sync and the blog are ON since 2026-12-17.

## Waiting on the owner (guide them click by click when they come back)
1. **Analytics IDs**: postponed by the owner. GA4 ID `G-YNEBX23MC7` is ready to use.
2. **Adsterra**: a **Social Bar** unit (its script src goes in `config.js` `ads.scripts`), a separate unit per slot, and a 160x600 unit for the side slot.

## Later
- AI feature (#17): on hold.
- Pro subscription.

## Watch
- The hourly "Blog pages" Action (`.github/workflows/blog.yml`) commits to `main`. If it fails, see `docs/DEPLOY.md`.
- Ad auto-refresh is on (`ads.refresh`). If Adsterra complains, set `refresh: false`.
- The break popup shows at most every 5 minutes (`ads.popup.every`). Raise it if visitors find it too frequent.

## Last session (2026-12-18)
Blog posts are static pages now (AI tools and search can read them), new blog look and reading page, smaller
break popup, sharp preview zoom. Plan: `docs/plan/2026-12-18-blog-static-pages-and-polish.md`, decision 0003.
Pushed live on 2026-12-18 (f51b7d7): the post page answers 200 with its headings and table, and the
"Blog pages" Action ran once by hand with success (no change to commit). Not seen yet: the Action committing a new post.
