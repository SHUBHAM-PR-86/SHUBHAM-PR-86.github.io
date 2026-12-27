# SaralPad

Free online HTML, CSS and JavaScript compiler with live preview, live link sharing & owner-authorized sync, Python/Java/Dart/C/C++ runners, 13 developer tools, side-by-side HTML compare, and a community blog.

Live: https://saralpad.revastechnologies.com/

## Quick Start for Developers (Read in 5 Minutes)

1. Read `AGENTS.md` (rules & workflow), `docs/project/architecture.md` (full map), and `docs/STATUS.md` (current state & pending owner tasks).
2. No `npm install` needed — plain HTML/CSS/JS + Node (`build.mjs`). Tests need `playwright-cli`.
3. Key commands:
   - Rebuild generated pages: `node build.mjs` (use `SARAL_OFFLINE=1 node build.mjs` without network)
   - Syntax check: `node --check <file>.js`
   - Smoke tests (all pages): `tests/run.sh smoke`
   - Full feature tests: `tests/run.sh features`
   - Screenshots: `tests/run.sh shots` → `tests/.shots/`
   - AI kit health check: `bash scripts/ai/doctor.sh`
4. **Warning:** pushing to `main` deploys live via GitHub Pages. Never commit secrets or client data.

## Folder Map (Why flat root? See ADR 0005)

```text
saralpad/
├── index.html, style.css, config.js     # Web editor shell, global styles, all settings
├── app.js, share.js, projects.js        # Editor core, Live Share (?s=), projects & storage meter
├── insights.js, site.js                 # Stats/Check tab & shared runtime (window.Saral)
├── lang.js, tools.js, compare.js        # Language runners, 13 dev tools, compare tool
├── history.js, blog.js, blog-md.js      # History page, blog UI (Private/Public), safe Markdown
├── cloud.js                             # Firebase Auth + Firestore client (loaded only if configured)
├── build.mjs                            # Static page generator (runs hourly in GitHub Actions)
├── about.html, privacy.html             # Hand-written static pages
├── firestore.rules, firestore.indexes.json, firebase.json, CNAME
├── .github/workflows/blog.yml           # Hourly blog static page rebuild Action
├── tests/                               # Playwright routing tests (run.sh, smoke.js, features.js, shots.js)
├── scripts/ai/                          # AI kit helpers (doctor.sh, status.sh, sync-skills.sh)
├── docs/                                # Architecture, ADRs, plans, memory, STATUS, DEPLOY, CHANGELOG
├── AGENTS.md, CLAUDE.md, .agents/       # Shared AI rules & skills (mirrored to .claude/ and .cursor/)
└── [GENERATED — do not edit by hand]:
    python/ java/ dart/ c/ cpp/ tools/ compare/ history/ blog/
    404.html llms.txt sitemap.xml robots.txt manifest.webmanifest
```

## Key Features & Setup Notes

- **Live Share & Sync (`?s=<id>`):** Quick `#z=` snapshot link works without login; Live Share uses Firestore (`shares/{id}`) with 3 owner modes (`view`, `approved` request/approve per person, `edit`). Publish `firestore.rules` in Firebase Console when rules change (`docs/DEPLOY.md`).
- **Workspace & Storage:** In-window **Expand Output** (full webpage) & **Focus Code** modes (`Esc` exits), in-page `#link` scrolling sealed inside preview iframe, browser storage usage meter + Clear snapshots, and `saral.ownerUid` per-account data isolation.
- **Blog:** Static SEO/AI-readable pages via `build.mjs` (decision 0003), with **Private / Public** toggle, filter pills, and uid-scoped drafts.
- **Ads & Analytics:** Settings live in `config.js` (`analytics.ga4`: `G-YNEBX23MC7`, `ads.slots`, optional `ads.native`, `ads.refresh: false`). Open any page with `?adpreview` to inspect slots and catch duplicate unit keys.

## Custom Domain & Firebase

See `docs/DEPLOY.md` for full click-by-click steps on Cloudflare DNS (never touch nameservers or other records), Firebase Console rules publishing, Adsterra units, and AdSense preparation.
