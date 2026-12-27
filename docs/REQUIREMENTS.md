# Requirements

Every request from the owner, with status. ✅ done · 🟡 waiting on the owner · ⏸ on hold · ⏳ later

## Round 1 (2026-12-11)
| # | Request | Status |
|---|---|---|
| 0 | Output alignment broken after pasting HTML | ✅ pasting a full page clears the starter CSS/JS (with Undo) |
| 1 | Subdomain on the company domain | ✅ saralpad.revastechnologies.com |
| 2 | Analytics: users, taps, graphs | ✅ GA4 (`G-YNEBX23MC7`) ON (2026-12-27); Clarity optional |
| 3 | SEO (last) | ✅ meta, OG image, JSON-LD, sitemap, one page per tool |
| 5 | Suggestions while typing | ✅ all editors, Ctrl+Space |
| 6 | Folder structure, download/save project, sync | ✅ projects, zip, folder import and live folder sync, cloud sync when signed in |
| 7 | Which ad network pays best | ✅ advice given; using Adsterra |
| 8 | Popup ad skippable after a few seconds, 2 top ads, fixed footer ad | ✅ |
| 9 | Medium-like blog per account | ✅ live since 2026-12-17 |
| 10 | Easy search | ✅ Ctrl+K palette |
| 11 | Refresh button; Pro subscription later | ✅ refresh · ⏳ Pro |
| 12 | Good UI/UX | ✅ ongoing |
| 13 | Character count per file, suggestions to shorten code | ✅ stats bar + Check tab |
| 14 | Remove extra spaces, keep single spaces | ✅ menu action + tool page |
| 15 | Auto-delete old code after some time | ✅ keep-days setting on My code |
| 16 | Compare 2 HTML codes and outputs | ✅ |
| 17 | AI feature | ⏸ on hold by the owner |

## Round 2 feedback (2026-12-16)
| Request | Status |
|---|---|
| Popup should feel like a friend: "close eyes 5 sec, relax, sit straight" | ✅ break popup with rotating tips, 5 s countdown, ad below |
| HTML output panel adjustable | ✅ custom size by dragging, zoom, full screen, below/side layout, console height |
| Ads change by themselves, no page refresh needed | ✅ auto-refresh of visible slots (owner accepted the policy risk) |
| Compare should highlight each difference | ✅ word-level marks, change navigation, overlay |
| Claude works as the whole team; rules, memory and docs in the repo so a new device needs no re-indexing; save tokens | ✅ `CLAUDE.md`, `docs/`, `tests/` |

## Round 3 feedback (2026-12-16)
| Request | Status |
|---|---|
| Polish the website compare UI and break-ad dialog text/font | ✅ clearer compare controls and responsive break dialog |
| Smaller, nicer break popup on the editor page | ✅ 340px wide, compact (2026-12-18) |
| Text stays sharp when the preview is zoomed | ✅ CSS zoom (2026-12-18) |
| Blog readable by AI tools and search without JavaScript | ✅ static page per post, feed, llms.txt, sitemap (decision 0003); goes live with the next push |
| Blog looks good and is pleasant to read | ✅ new list and reading page (2026-12-18) |
| Show the changes inside the compared outputs; overlay text was garbled | ✅ changed words marked in both outputs, merged "Marked changes" view, resizable |
| Safety: no hacking or misuse | ✅ visitor code is sealed off from site storage and login; ads run in the page (decision 0002) |
| Set up the AI starter kit so a long project stays cheap in tokens | ✅ `AGENTS.md` + `docs/memory`, `docs/plan`, `docs/decisions`, `docs/project` |

## Round 4 (2026-12-27)
| Request | Status |
|---|---|
| Audit current ad network (Adsterra) and optimize for max safe earning | ✅ research + Native Banner slot + `refresh: false` + duplicate-key warning + GA4 ON (unique Adsterra unit keys pending in dashboard) |
| Live link sharing with owner-authorized edit & sync | ✅ `?s=<id>` Share dialog (`view` / `approved` per-person request & approve / `edit`), live bar, `firestore.rules`, mocked tests (ready to push + publish rules) |
| Browser storage limit check & management | ✅ `store.usage()`, quota warning, auto-trim snapshots, Projects storage meter & Clear snapshots button |
| Full webpage output & customizable big-screen workspace | ✅ Expand Output (`#max-out`), Focus Code (`#focus-code`), Escape to exit, hides ads/rail/live-bar during Expand |
| Demo examples show chosen item + landing page demo | ✅ `#examples` keeps chosen name (`lang.js`) + generic Landing page template (`app.js`, no client data) |
| Login-wise isolated data sync & Blog Private/Public | ✅ `saral.ownerUid` cache isolation across accounts, uid-scoped drafts, blog Visibility selector, `All / Public / Private` filters, one-click toggle |
