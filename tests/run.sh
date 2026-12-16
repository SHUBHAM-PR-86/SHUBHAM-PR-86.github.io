#!/usr/bin/env bash
# Runs a browser test against the local files (no web server needed).
# Usage: tests/run.sh [smoke|features]      (default: smoke)
# Needs playwright-cli (npm i -g @playwright/cli). Pages load from http://saral.test/,
# which is routed to this folder; ad, analytics and Firebase requests get an empty answer.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME="${1:-smoke}"
OUT="${TMPDIR:-/tmp}/saral-test-$NAME.js"
sed "s#__ROOT__#$ROOT#g" "$ROOT/tests/serve.js" > "$OUT"
cat "$ROOT/tests/$NAME.js" >> "$OUT"
echo "}" >> "$OUT"
playwright-cli open >/dev/null 2>&1 || true
playwright-cli --raw run-code --filename="$OUT" | node -e 'let s=require("fs").readFileSync(0,"utf8").trim();try{s=JSON.parse(s)}catch{};console.log(s)'
