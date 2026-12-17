---
title: <Short task title>
status: draft            # draft | approved | in-progress | done | abandoned
created: YYYY-MM-DD
updated: YYYY-MM-DD
agent: <claude | cursor | antigravity | human>
scratch: docs/memory/scratch/<slug>.md
---

# <Short task title>

## Goal
<One or two sentences: what "done" looks like for the user.>

## Context
<Why this is needed. Relevant files, existing behaviour, related ADRs (docs/decisions/NNNN) and MEMORY.md entries.>

## Assumptions
- <Anything assumed rather than confirmed.>

## Approach
<The chosen approach in a few lines. If real alternatives exist, list them briefly and why they were rejected. Big choices → ADR.>

## Steps
- [ ] 1. <Small, verifiable step> (`path/to/file`)
- [ ] 2. ...
- [ ] 3. Tests for the new/changed behaviour
- [ ] 4. Verify (see below)

## Risks / open questions
- <What could go wrong; what still needs an answer.>

## Verification
- <Exact commands, e.g. `npm test`, `flutter test`, `go test ./...`>
- <Manual checks, e.g. "login on Android emulator works offline">

## Changes
<!-- Log scope changes made after approval: YYYY-MM-DD: what changed and why -->

## Outcome
<!-- Filled at wrap-up: what shipped, deviations, follow-ups, ADRs created -->
