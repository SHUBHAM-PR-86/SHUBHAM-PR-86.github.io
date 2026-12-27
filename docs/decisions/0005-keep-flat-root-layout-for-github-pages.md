---
id: 0005
title: Keep flat root folder layout for GitHub Pages and organize via clear documentation map
status: accepted
date: 2026-12-27
related-plan: none
---

# 0005. Keep flat root folder layout for GitHub Pages and organize via clear documentation map

## Context
The owner wants a clean, developer-ready folder structure before sharing the SaralPad repository with another developer. Moving `index.html`, `app.js`, `style.css`, `share.js`, `tools/`, etc. into a `src/` folder looks tidy in framework apps, but SaralPad is a zero-build static site served directly from branch `main` root on GitHub Pages (with `.github/workflows/blog.yml` committing generated pages to `main`).

## Options considered
1. **Move source into `src/` and output into `dist/`:** requires adding a GitHub Pages Actions deploy pipeline, rewriting all relative script/asset paths, updating `build.mjs`, `blog.yml`, and `tests/serve.js`, and carries high risk of breaking live URLs during handoff.
2. **Keep flat root layout (zero-build contract) + clean separation & documentation map:** zero breakage, instant developer comprehension via `README.md` folder tree (Source / Generated / Config & Rules / Docs & AI memory / Tests), strict `.gitignore`, and reusable `project-architecture` + `developer-handoff` skills.

## Decision
Option 2. Keep the flat root layout while on GitHub Pages zero-build hosting; document every file, generated folder, storage key, and Firestore collection clearly in `README.md` and `docs/project/architecture.md`.

## Consequences
- **Positive:** zero broken live URLs, no new build tooling, instant cloning & running (`node build.mjs` + `tests/run.sh`), easy 5-minute developer onboarding.
- **Negative / costs:** repo root lists both editable source scripts and generated page directories (mitigated by clear folder map + "do not edit" warnings).
- **Follow-ups:** revisit `src/` + `dist/` only if SaralPad ever migrates to a bundler/framework (e.g. Vite/Next.js).
