---
title: Live link sharing and owner-authorized sync
status: done
created: 2026-12-27
updated: 2026-12-27
agent: antigravity
scratch: docs/memory/scratch/live-share-sync.md
---

# Live link sharing and owner-authorized sync

## Goal
Let SaralPad users share a short link (`?s=<id>`) to their live HTML/CSS/JS work so friends can open it directly on SaralPad, see live preview updates, and edit/sync changes **only when the owner authorizes it**.

## Context
- Currently `app.js` `share()` encodes `[html, css, js]` into a static URL hash (`#z=...` deflated base64url). It works offline without login, but:
  - URLs get huge for bigger code.
  - Changes by the owner do not sync to friends.
  - No permission control (view-only vs authorized edit/sync) or revoke option.
- Existing infrastructure: Firebase Auth (Google sign-in) + Firestore (`cloud.js`, `firestore.rules`) are already live.
- Preview isolation: HTML/CSS/JS preview runs inside `sandbox="allow-scripts allow-modals allow-forms allow-popups"` (no `allow-same-origin`), so opening a friend's HTML cannot read site storage or hijack login.
- Related memory: `MEMORY.md` notes tests cannot reach Firestore and mock `/cloud.js` instead.

## Assumptions
- Uses existing Firebase Spark (free) plan — no new paid service or dependency.
- V1 covers the main HTML/CSS/JS editor (`index.html`). Other language pages (`python/`, `java/`, etc.) keep `#z=` links for now and can be added in V2 if needed.
- Concurrent editing uses debounced **last-write-wins** (simple, free, zero new libraries) rather than full Google-Docs CRDT/OT.

## Approach
Keep **both** sharing modes inside a clean **Share dialog**:
1. **Static link (existing `#z=...`)** — works without sign-in, snapshot forever, private to the link.
2. **Live Share link (`?s=<shareId>`)** — requires Google sign-in to create; short URL stored in Firestore `shares/{shareId}`.

### Firestore schema (`shares/{shareId}`)
- `owner`: string (creator UID, immutable)
- `ownerName`: string (<= 80 chars)
- `title`: string (<= 80 chars)
- `html`, `css`, `js`: strings (< 150 KB each)
- `mode`: `'view' | 'edit' | 'approved'`
  - `view` (default): friends view live HTML/code and receive owner updates in real time. Cannot write.
  - `edit`: any **signed-in** friend with the link can edit & sync changes live.
  - `approved`: friends can view live; to edit & sync, they click **Request edit access** → owner clicks **Approve / Remove** in the Share dialog (`editors` array of UIDs + `requests` subcollection).
- `editors`: array of UIDs (<= 50; checked by Firestore rules for `approved` mode)
- `updatedAt`: serverTimestamp
- `updatedBy`: UID of last writer
- `updatedByName`: string (<= 80 chars)
- `rev`: number (monotonically incremented or timestamp check to avoid clobbering)

### Security rules (`firestore.rules`)
- `allow get: if true;` (anyone with exact share ID can open it; `allow list: if isOwner` so nobody can scrape all shares!).
- `allow create`: signed-in, `owner == request.auth.uid`, valid sizes/mode/title.
- `allow update`:
  - **Owner:** can update code, `title`, `mode`, `editors`. Cannot change `owner`.
  - **Authorized friend:** only when `(resource.data.mode == 'edit') || (resource.data.mode == 'approved' && request.auth.uid in resource.data.editors)`. May **only** update `html`, `css`, `js`, `updatedAt`, `updatedBy`, `updatedByName` (cannot change `owner`, `mode`, `editors`, or `delete`).
- `allow delete`: **owner only**.
- `shares/{shareId}/requests/{uid}` (for `approved` mode):
  - Signed-in friend can create/read/delete their own request (`name`, `photo`, `at`).
  - Owner can list/read/delete all requests (Approve adds `uid` to `editors` and removes request).

### UX & Safety safeguards
- **Live bar** above the editor when a `?s=` link is open: shows title, mode (`View only` / `Edit & Sync ON` / `Owner`), last updated by + time, **Follow live** toggle, **Request edit** (if `approved` mode), **Save a copy to my projects**, and **Share settings** (for owner) / **Leave**.
- **Safety snapshot:** before opening a live share or accepting an incoming remote overwrite over unsaved local edits, take a local `snapshot('before live share')`.
- **Rate control / free-tier budget:** debounce writes (1.5 s) and pause Firestore listener when tab is hidden for a long time (optional or simple unsubscribe on Leave). Never write unchanged code.
- **Revoke anytime:** owner can switch `edit` → `view` instantly or **Delete live link** (friends lose sync immediately).
- **Conflict cue:** if remote `updatedAt` changed by another user while typing, show a small toast (`Updated by <name>`) and skip feedback loop (don't echo remote update back as a local write).
- **Privacy policy update:** mention live shared links are stored in Firebase Firestore and visible to anyone with the link.

## Steps
- [x] 1. Confirm owner choices: (a) include all 3 modes (`view`, `approved` per-friend authorization, `edit` open to signed-in link holders) or start with `view` + `edit` only? (b) should friends need Google sign-in to **view**? (Default recommendation: No login to view, Google sign-in required to edit/sync.)
- [x] 2. Update `firestore.rules` (and note owner needs to deploy rules via Firebase Console / CLI — we check if `firebase` CLI is available or give click-by-click steps).
- [x] 3. Add live share methods to `cloud.js` using Firestore `onSnapshot` (`createShare`, `getShare`, `watchShare`, `updateShareCode`, `updateShareSettings`, `deleteShare`, `requestAccess`, `watchRequests`, `approveRequest`, `removeEditor`, `listMyShares`).
- [x] 4. Create `share.js` (keep `app.js` small!) to manage the Share dialog, `?s=<id>` loading, live sync bar, debounced push, remote apply without echo loops, "Save a copy", and owner manage/approve UI.
- [x] 5. Wire `share.js` into `index.html`, add minimal styles to `style.css`, and hook `app.js` Share button + startup (`?s=` before `#z=`).
- [x] 6. Update `privacy.html` (and `build.mjs` if FAQ mentions share links).
- [x] 7. Add browser tests in `tests/features.js` using a mocked `/cloud.js` stand-in (view-only, live update received, owner switches mode, authorized friend edits & syncs, unauthorized blocked, save a copy, revoke/delete, static `#z=` fallback still works).
- [x] 8. Run `node --check`, `node build.mjs`, `tests/run.sh smoke`, `tests/run.sh features`, `tests/run.sh shots`.
- [x] 9. Write ADR (`docs/decisions/0004-live-share-firestore-lww.md`) for Firestore LWW vs URL-hash vs Yjs/RTDB.

## Risks / open questions
- **Firestore rules deployment:** Code changes on GitHub Pages do NOT automatically deploy `firestore.rules` — rules must be deployed to Firebase (`firebase deploy --only firestore:rules` or paste in Firebase Console Rules tab).
- **Simultaneous typing:** With LWW + 1.5s debounce, two people editing the exact same second may overwrite each other's latest keystroke. For pair demo/teaching/review it works great; true Google-Docs CRDT is a V2 upgrade.
- **Firebase free-tier quotas:** Heavy usage (many open live tabs) consumes reads/writes; debouncing + max 150 KB/field keeps usage low.
- **Owner choices needed before coding:**
  1. Include **Approve per person** mode (`requests` + `Approve` button) in V1? (Matches "agr owner ne authorize kiya ho to" directly.)
  2. Anonymous viewing OK (only editing requires Google sign-in)?
  3. Include a **My shared links** list (so owner can see & delete old links later)?

## Verification
- `node --check share.js && node --check cloud.js && node --check app.js`
- `node build.mjs`
- `tests/run.sh smoke`
- `tests/run.sh features`
- `tests/run.sh shots` (Share dialog + live bar visual check)
- Manual check after pushing & deploying rules: open `?s=<id>` in two browser profiles (owner + friend).

## Changes
<!-- Log scope changes made after approval -->

## Outcome
Shipped Live Share (`?s=<id>`) with `share.js`, `cloud.js` Firestore `onSnapshot` API, `firestore.rules` for `shares/{id}` + `requests/{uid}`, Share dialog with both static `#z=` quick link and Live Share (`view`, `approved` per-person request/approve, `edit` for signed-in link holders), live sync bar, privacy policy update, ADR 0004, and mocked-cloud browser tests (all passing, screenshot verified at `tests/.shots/live-share-dialog.png`). Not tested against real Firestore yet (no Firebase CLI): owner must push and publish `firestore.rules` in Firebase Console (see `docs/DEPLOY.md`).
