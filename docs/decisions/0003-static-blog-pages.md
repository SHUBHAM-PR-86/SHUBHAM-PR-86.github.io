---
id: 0003
title: Blog posts become static pages at build time, with our own Markdown renderer
status: accepted
date: 2026-12-18
related-plan: docs/plan/2026-12-18-blog-static-pages-and-polish.md
---

# 0003. Blog posts become static pages at build time, with our own Markdown renderer

## Context
Posts live in Firestore and `blog.js` painted them in the browser. A tool that does not run JavaScript
(AI assistants, many crawlers, link previews) got a page that only said "Loading…". The site is static
(GitHub Pages), has no server and no npm dependencies. Anyone signed in can publish, so post text is untrusted.

## Options considered
1. **Keep client rendering, add meta tags only**: no build change / the text is still invisible without JavaScript.
2. **A server or cloud function that renders posts**: always fresh / needs a paid plan or a new service, and a new thing to run.
3. **Static pages written by `build.mjs` from the public Firestore REST API**: plain files, no new service /
   a new post has no page until the next build, so a scheduled GitHub Action rebuilds every hour.

For the Markdown: marked + DOMPurify cannot run in the build without a DOM or a dependency, and two
renderers would show a post differently on its static page and after the script paints it.

## Decision
Option 3. `build.mjs` writes `/blog/<title-slug>-<id>/index.html` for every published post, the post list in
`/blog/`, `blog/feed.xml`, `llms.txt` and post URLs in the sitemap; `blog.js` adds likes, responses and fresh
edits on top. One file, `blog-md.js`, renders Markdown in both places. It escapes every piece of text first
and only emits its own tags (links `https://`, `http://` or `mailto:`; images `https://`), so it is safe by
construction and replaces marked and DOMPurify.

## Consequences
- **Positive:** posts are readable without JavaScript; two CDN scripts fewer; one look everywhere.
- **Negative / costs:** raw HTML inside a post now shows as text; the renderer covers common Markdown, not all of CommonMark.
  `blog/posts.json` (the build's copy, used when the network is down) holds what the public post page already
  shows: title, text, author name and photo link.
- **Negative / costs:** a push by the Action does not start a Pages build, so the job asks for one through the Pages API.
  GitHub pauses scheduled jobs after 60 days without repository activity.
- **Follow-ups:** if the blog grows past 500 posts, page the query and the list.
