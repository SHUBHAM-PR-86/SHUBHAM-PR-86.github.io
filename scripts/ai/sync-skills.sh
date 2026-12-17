#!/usr/bin/env bash
# Mirror skills: .agents/skills (source of truth: Antigravity + Cursor) -> .claude/skills (Claude Code).
# Run after adding or editing any skill. Never edit .claude/skills directly.
set -euo pipefail
ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
SRC="$ROOT/.agents/skills"
DST="$ROOT/.claude/skills"

[ -d "$SRC" ] || { echo "No $SRC found"; exit 1; }
rm -rf "$DST"
mkdir -p "$DST"
cp -R "$SRC/." "$DST/"
count=$(find "$DST" -mindepth 2 -maxdepth 2 -name SKILL.md | wc -l | tr -d ' ')
echo "Synced $count skills: .agents/skills -> .claude/skills"
