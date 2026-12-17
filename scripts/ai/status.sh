#!/usr/bin/env bash
# Show active AI work: open plans and scratch memory.
# Used by the Claude Code SessionStart hook; safe to run by hand from any tool.
# Always exits 0 so it never blocks a session.

ROOT="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
cd "$ROOT" 2>/dev/null || exit 0

echo "## AI kit status (from scripts/ai/status.sh)"
found=0

for f in docs/plan/*.md; do
  [ -e "$f" ] || continue
  case "$(basename "$f")" in _TEMPLATE.md|README.md) continue ;; esac
  st=$(sed -n '1,15p' "$f" | grep -m1 -E '^status:' | sed -E 's/^status:[[:space:]]*//; s/[[:space:]]*#.*$//')
  case "$st" in
    draft|approved|in-progress) echo "- open plan [$st]: $f"; found=1 ;;
  esac
done

for f in docs/memory/scratch/*.md; do
  [ -e "$f" ] || continue
  [ "$(basename "$f")" = "_TEMPLATE.md" ] && continue
  echo "- scratch memory: $f"; found=1
done

[ "$found" -eq 0 ] && echo "- no open plans or scratch memory"

if grep -q '\*\*Stack:\*\* TBD' AGENTS.md 2>/dev/null; then
  echo "- AGENTS.md project info is still TBD: suggest running the bootstrap-project skill"
fi

if [ -f docs/memory/MEMORY.md ]; then
  lines=$(wc -l < docs/memory/MEMORY.md | tr -d ' ')
  [ "$lines" -gt 150 ] && echo "- MEMORY.md is $lines lines: run the prune-memory skill"
fi

exit 0
