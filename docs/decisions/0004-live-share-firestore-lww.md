---
id: 0004
title: Use Firestore with owner-gated last-write-wins for Live Share
status: accepted
date: 2026-12-27
related-plan: 2026-12-27-live-share-sync
---

# 0004. Use Firestore with owner-gated last-write-wins for Live Share

## Context
SaralPad needs shareable live HTML/CSS/JS links (`?s=<id>`) where friends can view live updates and edit/sync only when the owner authorizes it, without adding paid infrastructure or new npm dependencies.

## Options considered
1. **Static URL hash (`#z=`) only:** zero backend, works offline, but URLs grow large and edits never sync live.
2. **Yjs / WebRTC / Firebase RTDB:** real-time character-level merging (CRDT), but adds extra libraries, signaling/hosting setup, and higher complexity.
3. **Existing Firestore (`shares/{id}`) with debounced last-write-wins + security rules:** zero new services or libraries, reuses existing Google Sign-In, enforces permissions strictly in `firestore.rules` (`view`, `approved` per-person request/approve, `edit` for signed-in link holders).

## Decision
Option 3, keeping static `#z=` snapshot links as a no-login fallback in the same Share dialog.

## Consequences
- **Positive:** ships on the free Firebase Spark tier, owner has full revoke/approve control enforced server-side by Firestore rules, preview remains sandboxed without `allow-same-origin`.
- **Negative / costs:** if two authorized users edit the exact same second, the later write wins (1.2 s debounce). Rules in `firestore.rules` must be published to Firebase Console manually.
- **Follow-ups:** if true simultaneous pair-coding is requested later, revisit RTDB or Yjs CRDT.
