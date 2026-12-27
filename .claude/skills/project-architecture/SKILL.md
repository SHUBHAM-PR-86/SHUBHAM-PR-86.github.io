---
name: project-architecture
description: Design, audit, or safely reorganize a project's folder structure for its specific technology stack (static web, React/Next.js, Flutter, Node/Python API, monorepo) while keeping deploys, URLs, tests, and AI memory healthy. Use before restructuring folders, starting a new module, or onboarding/handing off a repo to another developer.
---

# Project Architecture & Folder Structure

Act as a senior/staff engineer: optimize for **clarity, cohesion, zero breakage, and fast onboarding** — never move files just for aesthetics.

## 1. Detect the stack and deploy contract first
Before proposing or moving any file, read:
- `AGENTS.md` (stack, commands, rules)
- `docs/project/architecture.md` (current map & generated folders)
- CI / deploy config (`.github/workflows/`, `firebase.json`, `vercel.json`, `Dockerfile`, `CNAME`, `package.json`, `pubspec.yaml`, `pyproject.toml`)

**Golden rule:** Never move deployed entrypoints or URL-mapped folders (e.g. GitHub Pages root files, Next.js `app/`, Django `migrations/`) unless you update the build/deploy pipeline in the same change and verify HTTP 200 / build output.

## 2. Choose the best layout by stack

### Static Web / Zero-Build (e.g. GitHub Pages)
- Keep root-served entrypoints (`index.html`, `CNAME`, `style.css`, feature scripts) where the host serves them; document **source vs generated** clearly in `README.md` and `docs/project/architecture.md`.
- Put reusable generators in `build.mjs` / `scripts/`, tests in `tests/`, docs & AI memory in `docs/`.
- Record an ADR if staying flat vs introducing a bundler (`dist/`).

### React / Vite / Next.js
```text
src/
  app/ or pages/        # routing entrypoints only (thin)
  features/<domain>/    # feature-first: components, hooks, api, types, tests
  components/           # truly shared UI primitives
  lib/                  # api client, storage, validation, utils
  styles/               # tokens, globals
tests/                  # integration / e2e tests
docs/                   # project, plan, decisions, memory
```

### Flutter / Dart
```text
lib/
  app/                  # router, theme, bootstrap
  core/                 # config, network, errors, shared widgets, utils
  features/<feature>/
    data/               # models, datasources, repo impl
    domain/             # entities, repo contracts, use-cases (only when complex)
    presentation/       # screens, widgets, controllers/providers
test/                   # mirrors lib/
```

### Node / Express / NestJS / Backend API
```text
src/
  config/               # env parsing, constants
  modules/<domain>/     # controller/routes, service, repository, schema, test
  middleware/           # auth, rate-limit, error handler
  db/                   # migrations, seeds, client
tests/                  # integration & e2e
```

### Python / FastAPI / Django
```text
app/
  core/                 # settings, logging, security
  api/                  # routers / views (thin)
  services/             # business logic
  models/               # ORM / DB models
  schemas/              # Pydantic DTOs / validation
tests/
```

### Monorepo
```text
apps/<app-name>/        # deployable web, mobile, api apps
packages/<pkg-name>/    # shared UI, types, utils, configs
docs/                   # cross-app architecture, ADRs, plans
```

## 3. Universal hygiene rules
- **One responsibility per file.** Split large files only when crossing natural boundaries (feature, data vs UI), never create trivial 5-line wrappers.
- **No mixed source & generated edits.** Mark generated folders clearly in `README.md`, `AGENTS.md`, and `docs/project/architecture.md`.
- **Clean `.gitignore`:** ignore build caches, `.shots/`, `.playwright-cli/`, `node_modules/`, `.venv/`, `.dart_tool/`, `.env*`, OS junk (`.DS_Store`).
- **Keep AI memory separated:** durable facts → `docs/memory/MEMORY.md`, choices with trade-offs → `docs/decisions/NNNN-*.md`, active work → `docs/plan/`, temporary notes → `docs/memory/scratch/` (deleted at wrap-up).
- **Never commit secrets or client data** in public repos (use placeholder demo fixtures instead).

## 4. Safe refactor checklist
1. Write a plan in `docs/plan/YYYY-MM-DD-structure-*.md`.
2. Record an ADR in `docs/decisions/NNNN-*.md` when choosing a layout strategy.
3. Move files in small logical batches using `git mv` (preserves history).
4. Update imports, build scripts, CI workflows, `.gitignore`, tests, `README.md`, and `docs/project/architecture.md` in the same batch.
5. Run build + smoke + full tests + `bash scripts/ai/doctor.sh`.
6. Verify live/visual output and clean up orphaned scratch files.
