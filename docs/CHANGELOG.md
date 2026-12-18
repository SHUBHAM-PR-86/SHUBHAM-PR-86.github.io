# Changelog

Newest first. One line per change.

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
