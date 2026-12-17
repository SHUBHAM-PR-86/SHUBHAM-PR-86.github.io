---
name: record-decision
description: Write an architecture/technical decision record (ADR) in docs/decisions/. Use when a choice between real alternatives was made (library, framework, database, API design, data model, pattern, infrastructure, trade-off), or when the user says "record this decision" or "why did we choose X".
---

# Record a decision

## When it qualifies
Record it only if all of these hold: there were real alternatives, the choice is hard or costly to reverse or affects multiple parts of the code, and a future developer would ask "why is it like this?". Otherwise it belongs in `MEMORY.md` or nowhere.

## Steps
1. Find the next number: the highest `NNNN` in `docs/decisions/` + 1, zero-padded to 4 digits.
2. Create `docs/decisions/NNNN-<kebab-slug>.md` from `docs/decisions/_TEMPLATE.md`.
3. Fill every section. Context: the forces and constraints. Options: at least 2 real ones with honest pros and cons. Decision: one sentence. Consequences: both positive and negative.
4. Link the plan that produced it (`Related plan:`).
5. If it replaces an older ADR, set the old one to `status: superseded by NNNN` and link both ways. Never delete old ADRs.
6. Add one line to the index in `docs/decisions/README.md`: `| NNNN | Title | status | YYYY-MM-DD |`.

Keep it short: an ADR should fit on one screen.
