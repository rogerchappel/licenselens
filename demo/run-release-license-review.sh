#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
workspace="$(mktemp -d "${TMPDIR:-/tmp}/licenselens-review.XXXXXX")"
trap 'rm -rf "$workspace"' EXIT

cd "$repo_root"
npm run build >/dev/null

echo "== Human policy review =="
node dist/src/cli.js scan --cwd test/fixtures/mixed --format human || true

echo
echo "== CI check exit code =="
if node dist/src/cli.js check --cwd test/fixtures/mixed --format json >"$workspace/check.json"; then
  echo "unexpected pass for mixed fixture"
  exit 1
else
  status=$?
  if [ "$status" -ne 2 ]; then
    echo "expected exit code 2 for denied dependencies, got $status"
    exit 1
  fi
  echo "verified check exits 2 when denied dependencies are present"
fi

echo
echo "== Markdown release note =="
node dist/src/cli.js report --cwd test/fixtures/mixed --output "$workspace/LICENSELENS.md"
test -s "$workspace/LICENSELENS.md"
grep -q "LicenseLens" "$workspace/LICENSELENS.md"
sed -n '1,20p' "$workspace/LICENSELENS.md"
