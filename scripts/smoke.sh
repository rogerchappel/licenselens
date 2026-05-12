#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CLI="$ROOT/dist/src/cli.js"
FIXTURE="$ROOT/test/fixtures/mixed"
OUT="$ROOT/tmp/licenselens-report.md"

mkdir -p "$ROOT/tmp"
node "$CLI" scan --cwd "$ROOT/test/fixtures/permissive" --format human | grep -q "allow=2"
set +e
node "$CLI" check --cwd "$FIXTURE" --format json > "$ROOT/tmp/check.json"
code=$?
set -e
if [[ "$code" -ne 2 ]]; then
  echo "expected check to exit 2 for denied dependency, got $code" >&2
  exit 1
fi
grep -q '"deny"' "$ROOT/tmp/check.json"
node "$CLI" report --cwd "$FIXTURE" --output "$OUT"
grep -q "LicenseLens Report" "$OUT"
grep -q "gpl-lib" "$OUT"
echo "smoke ok"
