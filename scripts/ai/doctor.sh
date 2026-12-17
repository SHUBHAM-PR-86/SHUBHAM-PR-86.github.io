#!/usr/bin/env bash
# Health check for the AI kit. Exits 1 if anything needs fixing.
# Run before commits or in CI:  bash scripts/ai/doctor.sh

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT" || exit 1
problems=0
warn() { echo "✗ $1"; problems=$((problems + 1)); }
ok()   { echo "✓ $1"; }

# 1. Required files
for f in AGENTS.md CLAUDE.md .claude/settings.json .cursor/rules/00-ai-workflow.mdc \
         .agents/rules/00-ai-workflow.md docs/memory/MEMORY.md docs/plan/_TEMPLATE.md \
         docs/decisions/_TEMPLATE.md docs/memory/scratch/_TEMPLATE.md; do
  [ -f "$f" ] || warn "missing $f"
done
ok "required files checked"

# 2. Plans: valid name + valid status
open_slugs=" "
for f in docs/plan/*.md; do
  [ -e "$f" ] || continue
  b=$(basename "$f")
  case "$b" in _TEMPLATE.md|README.md) continue ;; esac
  if ! echo "$b" | grep -qE '^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]+\.md$'; then
    warn "plan name not YYYY-MM-DD-slug.md: $f (rename it, e.g. a Claude plan-mode file)"
  fi
  st=$(sed -n '1,15p' "$f" | grep -m1 -E '^status:' | sed -E 's/^status:[[:space:]]*//; s/[[:space:]]*#.*$//')
  case "$st" in
    draft|approved|in-progress) open_slugs="$open_slugs${b:11:${#b}-14} " ;;
    done|abandoned) ;;
    *) warn "plan has missing/invalid status ('$st'): $f" ;;
  esac
done
ok "plans checked"

# 3. Scratch files must belong to an open plan
for f in docs/memory/scratch/*.md; do
  [ -e "$f" ] || continue
  b=$(basename "$f" .md)
  [ "$b" = "_TEMPLATE" ] && continue
  case "$open_slugs" in
    *" $b "*) ;;
    *) warn "orphan scratch (no open plan '*-$b.md'): $f. Run wrap-up or prune-memory" ;;
  esac
done
ok "scratch memory checked"

# 4. MEMORY.md size
if [ -f docs/memory/MEMORY.md ]; then
  lines=$(wc -l < docs/memory/MEMORY.md | tr -d ' ')
  [ "$lines" -gt 150 ] && warn "MEMORY.md is $lines lines (>150). Run prune-memory"
fi

# 5. Skills mirror in sync
if [ -d .agents/skills ]; then
  if ! diff -rq .agents/skills .claude/skills >/dev/null 2>&1; then
    warn ".claude/skills is out of sync with .agents/skills. Run scripts/ai/sync-skills.sh"
  else
    ok "skills in sync"
  fi
fi

if [ "$problems" -eq 0 ]; then echo "All good."; exit 0; fi
echo "$problems problem(s) found."; exit 1
