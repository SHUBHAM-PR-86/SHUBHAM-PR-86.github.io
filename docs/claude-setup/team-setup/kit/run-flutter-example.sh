#!/usr/bin/env bash
# One command for all checks. Prints PASS/FAIL per step; exit 1 if any fail.
cd "$(dirname "$0")/.." || exit 1
fail=0
step() {
  local name=$1; shift
  if out=$("$@" 2>&1); then echo "PASS  $name"; else echo "FAIL  $name"; echo "$out" | tail -25; fail=1; fi
}
step "analyze" flutter analyze --no-pub
step "tests"   flutter test --no-pub
exit $fail
