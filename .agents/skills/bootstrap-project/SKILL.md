---
name: bootstrap-project
description: Set up this AI kit for a specific project. Use on a new or freshly cloned repo, or whenever AGENTS.md section 1 still says TBD. Detects or agrees the stack (web, mobile, backend, full-stack, etc.), then fills in AGENTS.md and docs/project/. Does not scaffold framework code unless asked.
---

# Bootstrap project

Goal: turn the generic kit into this project's context. Write docs only. **Do not generate framework boilerplate** unless the user explicitly asks.

## 1. Detect what exists
Look at the repo root (and one level down for monorepos) for manifests, for example:
`package.json`, `pnpm-workspace.yaml`, `pubspec.yaml`, `go.mod`, `Cargo.toml`, `pyproject.toml`, `requirements.txt`, `build.gradle(.kts)`, `pom.xml`, `Podfile`, `*.xcodeproj`, `composer.json`, `Gemfile`, `*.csproj`/`*.sln`, `Dockerfile`, `docker-compose.yml`, CI files in `.github/workflows/`.
Read the scripts/tasks in them to find the real install, dev, test, lint, and build commands.

## 2. If the repo is empty or unclear, ask once
Ask in a single message (skip anything already known):
- What are you building, and for whom? (one line)
- Type: web / mobile / backend / full-stack / desktop / CLI / library
- Preferred language and framework (or "recommend one")
- Data store, auth, hosting, if known
- Monorepo or single app?
If the user says "recommend", propose one stack with the decisive reason, get a yes, then record it with `record-decision`.

## 3. Fill in the docs
- `AGENTS.md` §1 (Project) and §2 (Commands): replace every TBD. Use only commands you verified exist; write `n/a` where something doesn't apply.
- `docs/project/overview.md`: purpose, users, scope, non-goals.
- `docs/project/architecture.md`: components, data flow, folder map (current state, not aspirations).
- `docs/project/conventions.md`: stack-specific rules, e.g. folder structure, naming, state management, API style, error handling, testing approach, platform notes (iOS/Android, browser support, etc.). Prefer what the codebase already does over generic best practice.

## 4. Record and verify
- Stack choice → `docs/decisions/0002-tech-stack.md` via `record-decision` (if not already recorded).
- Run the install and test/lint commands if cheap, and note the results.
- Add any setup gotchas to `docs/memory/MEMORY.md`.
- Tell the user what was filled in and what is still unknown.
