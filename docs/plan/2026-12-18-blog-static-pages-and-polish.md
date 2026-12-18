---
title: Blog pages that AI and search can read, nicer reading, smaller break popup, sharp zoom
status: done
created: 2026-12-18
updated: 2026-12-18
agent: claude
scratch: docs/memory/scratch/blog-static-pages-and-polish.md
---

# Blog pages that AI and search can read, nicer reading, smaller break popup, sharp zoom

## Goal
A blog post opens as a real HTML page that AI tools and search engines can read without JavaScript, the blog
looks good and is pleasant to read, the owner's pasted post shows its headings and table, the break popup is
small, and text in a zoomed preview stays sharp.

## Context
- Posts live in Firestore and `blog.js` paints them, so a fetch of `/blog/?p=<id>` returns only "Loading…".
- The owner's live post was pasted as plain text: headings are bare lines and the table is tab-separated, so
  nothing is formatted.
- The preview zoom uses `transform: scale()` on the iframe (`app.js` `layoutFrame`), which blurs text on
  real screens.
- The break popup (`site.js` `popupAd`, `.adpop` in `style.css`) is 440px wide with large type.

## Assumptions
- "HTML page popup" means the break popup on the editor page.
- "Text buffer on zoom" means blurry text in the zoomed preview.
- Published posts are public (Firestore rules), so the build may read them without a login.

## Approach
Decision 0003: `build.mjs` reads published posts over the Firestore REST API and writes one static page per
post at `/blog/<title-slug>-<id>/`, a static post list in `/blog/`, `blog/feed.xml`, `llms.txt`, and post
URLs in the sitemap. `blog.js` then adds likes, responses and fresh edits on top. One small renderer,
`blog-md.js`, turns Markdown into safe HTML in both the browser and the build (it escapes everything first),
replacing marked and DOMPurify. It also repairs pasted plain text (bare heading lines, tab tables). A GitHub
Action rebuilds on a schedule so new posts get their page without anyone at a computer.

## Steps
- [x] 1. Plan and scratch files
- [x] 2. `blog-md.js`: Markdown to safe HTML, plain-text repair, shared helpers
- [x] 3. `build.mjs`: fetch posts (cache in `blog/posts.json`), post pages, list, feed, `llms.txt`, sitemap, robots, 404 page
- [x] 4. `blog.js`: work on static pages, pretty links, reading progress, contents list, end-of-post card, paste as Markdown
- [x] 5. `style.css`: blog look and reading comfort; smaller break popup
- [x] 6. `app.js`: sharp zoom with CSS `zoom`
- [x] 7. `.github/workflows/blog.yml`: rebuild on a schedule (active only after a push)
- [x] 8. Tests in `tests/features.js`, screenshots, smoke
- [x] 9. Docs: decision 0003, architecture, STATUS, REQUIREMENTS, CHANGELOG, DEPLOY, MEMORY

## Risks / open questions
- Posts are written by anyone signed in: the static HTML must be safe. The renderer escapes all text and
  only emits its own tags; links and images must start with `https://`.
- A new post has no static page until the next build; `/blog/?p=<id>` keeps working until then.
- The scheduled Action commits to `main` (the live site). Needs the owner's go-ahead with the push.

## Verification
- `node build.mjs`, `node --check` on changed scripts
- `tests/run.sh smoke`, `tests/run.sh features`
- `curl`-style check: the post page HTML contains the post text, headings and table
- Screenshots of the blog list, a post (desktop and 390px), the break popup

## Changes
- 2026-12-18: `htmlToMd` lives in `blog-md.js` (as `fromHtml`) so the tests can reach it.
- 2026-12-18: the Action also calls the Pages builds API, because its own push does not start a Pages build.
- 2026-12-18: added `404.html` so the old address of a renamed post still reaches the post.

## Outcome
Shipped locally, not pushed (the owner decides when it goes live). Static page per post with BlogPosting data,
post list in `/blog/`, `blog/feed.xml`, `llms.txt`, sitemap entries, `404.html`; shared safe renderer
`blog-md.js` (marked and DOMPurify removed); new blog list and reading page; paste keeps formatting; break
popup 340px; preview zoom with CSS `zoom`. Decision 0003. `tests/run.sh smoke` and `features` pass.
Not tested: the GitHub Action (runs only on GitHub), real ads, Safari and Firefox (zoom falls back to the old
transform where CSS zoom does not reach inside a frame), a real signed-in publish.
Follow-ups: after the push, watch the first Action run; page the post query past 500 posts.
