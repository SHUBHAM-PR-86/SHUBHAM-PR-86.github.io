# Changelog

Newest first. One line per change.

## 2026-12-27
- Output area upgrade: collapsed empty Console by default (`+185px` preview height), highlighted **⤢ Big view** button, hid `#ad-side` during Expand/Focus modes, and raised `#ad-side` breakpoint to `1440px` so laptops get wide previews (`index.html`, `app.js`, `style.css`).
- Fixed Adsterra `414 Request-URI Too Large` on long `#z=` share links by adding `<meta name="referrer" content="strict-origin-when-cross-origin">`, clearing large `#z=` hashes after decode (`app.js`), and promoting **Short Live Link (`?s=<id>`)** to the top of the Share dialog with a size warning for offline links (`share.js`).
- Enabled live Adsterra `side` (160×600) and `native` (4:1 Native Banner) units in `config.js` and verified published `firestore.rules` for Live Share (`shares/{id}`).
- Added reusable `project-architecture` and `developer-handoff` skills (`.agents/skills/` + mirrored `.claude/skills/`, also saved in `~/ai-team-kit/project-skills/architecture/`), ADR 0005 (keep flat root for GitHub Pages), and refreshed developer-handoff `README.md` + `docs/project/architecture.md`.
- Responsive fix: prevented header button clipping (`Search`, `More`, `Sign in`, `Run`) across laptop (1024px) and phone (360–390px) viewports, made `#ed-stats` and `.out-pane .tabs` scroll cleanly without overflow (`style.css`).
- Storage limit manager: `store.usage()` meter and Clear snapshots button inside Projects dialog, quota warning toast, and snapshot auto-trim on `QuotaExceededError`.
- Workspace: added in-window **Expand Output** (full webpage view, hides ads/rail/live-bar) and **Focus Code** toggles with `Escape` exit.
- Templates & examples: added generic multi-section **Landing page** demo template (no client data); `#examples` on language pages keeps the selected example visible.
- Per-user sync isolation (`saral.ownerUid`): switching accounts on the same browser clears previous account's cached projects/history/drafts before syncing.
- Blog **Private / Public** management: explicit Visibility selector in editor, `Private` / `Public` badges, `All / Public / Private` filter pills, one-click `Make Private / Make Public` toggle in My posts, and uid-scoped local drafts.
- Live Share & Sync (`?s=<id>`): Share dialog with Quick `#z=` snapshot link plus Firestore-backed live links supporting `view`, `approved` (request/approve per person) and `edit` (signed-in link holders) modes, live sync bar, debounced updates, safety snapshot and revoke/delete (decision 0004).
- Ads & analytics: enabled GA4 (`G-YNEBX23MC7`), turned off `ads.refresh` by default (safer CPM & AdSense-ready), added `ads.native` slot across pages, added `ad_loaded`/`ad_blocked` events, duplicate-key warning in `?adpreview`, and `skipScriptsOn` for blog authoring.
- Fixed in-page `#section` links inside the HTML preview so clicking them scrolls inside the frame instead of loading SaralPad inside itself (`app.js` `HOOK`), and preserved extra URL query parameters when attaching/leaving a live share (`share.js`).
- Updated `firestore.rules`, `privacy.html` and `docs/DEPLOY.md`.

## 2026-12-18
- Blog: every published post is now a real page (`/blog/<title>-<id>/`) that AI tools and search engines read without JavaScript, with article data for search, a feed (`/blog/feed.xml`), `llms.txt` and post addresses in the sitemap. An hourly GitHub Action builds pages for new posts.
- Blog: new look (hero, colour cards, lead post) and a reading page built for comfort: serif text, contents list, progress line, minutes left, end card, next posts, copy button on code.
- Blog: pasted plain text gets its headings, bold labels and tab tables back; pasting rich text into the editor keeps headings, lists, links and tables; a Table button in the toolbar.
- Blog: Markdown is rendered by our own `blog-md.js` (escapes everything first); marked and DOMPurify are gone (decision 0003).
- Break popup is smaller (340px wide, compact text).
- Preview zoom uses CSS `zoom`, so text stays sharp at 25–150%.
- New `404.html`; it also sends old addresses of renamed posts to the post.

## 2026-12-17
- Compare: changed words are marked inside both outputs (red, green, yellow for style); "Spot the difference" is now one merged page, with Pixels and Fade as extra views; ↑↓ jumps through output changes.
- Preview sandbox: alerts, forms and new tabs work; site storage stays out of reach. Banner ads keep the proven loader.
- AI starter kit installed (`AGENTS.md`, `.claude/`, `.cursor/`, `.agents/`, `docs/plan|decisions|memory|project`).
- Google sign-in, cloud sync of history and projects, and the blog switched on (Firestore rules and index published).

## 2026-12-16
- Compare overlay now aligns both outputs, supports responsive width choices and manual resizing; preview panels can be resized too.
- Break reminder dialog has clearer typography and responsive layout; its text is built safely with DOM text nodes.
- Output panel: Custom size with draggable edges, zoom 25–150%, full screen, output below the code, console height drag; all remembered.
- Break popup replaces the plain popup ad: a friendly tip ("close your eyes", "look far away"…) with a 5 s countdown and the ad below.
- Ads change on their own every 60 s while on screen and the visitor is active (max 20 per page).
- Compare: exact changed words highlighted, ↑↓ jump between changes, Ignore spaces, unchanged lines folded, line numbers, "Spot the difference" overlay.
- Project docs (`CLAUDE.md`, `docs/`), browser tests (`tests/`), robots.txt keeps docs out of search.

## 2026-12-11 (d891242)
- Projects with zip and folder sync, Ctrl+K search, typing suggestions, Check tab, compare page, Medium-style blog, ads, analytics hooks, custom domain.

## 2026-12-09
- Python, Java, Dart, C, C++ runners; developer tools; code history; side bar (01177b0).
- Data to Code, header menu, text size, undo, start over (51ddb06). Adsterra banners (c7c88c9).
- Renamed to SaralPad, served from the github.io root (f436668, e9adcc7).
