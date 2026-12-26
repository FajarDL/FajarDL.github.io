#!/usr/bin/env bash
# Local/PR verification only. Restore the untracked preview output on exit.
set -euo pipefail
tmp=$(mktemp -d)
if [[ -d dist ]]; then mv dist "$tmp/preview"; fi
cleanup() {
  rm -rf dist
  if [[ -d "$tmp/preview" ]]; then mv "$tmp/preview" dist; fi
  rm -rf "$tmp"
}
trap cleanup EXIT
fixture=./tests/fixtures/production.mjs
build() { node --import "$fixture" node_modules/astro/bin/astro.mjs build; }

for case_name in changed empty unavailable; do
  echo "Scenario: $case_name"
  export SCENARIO="$case_name"
  build
  node --import "$fixture" scripts/check-artifact.mjs
  if [[ "$SCENARIO" == unavailable ]]; then
    if grep -q '7 hari terakhir' dist/index.html; then exit 1; fi
  else
    grep -q '7 hari terakhir — 21' dist/index.html
  fi
  if [[ "$SCENARIO" == changed ]]; then
    test -e dist/projects/repo-999/index.html
    test ! -e dist/projects/bacabaca/index.html
    CHECK_RELEASE=1 CHECK_BEACON=1 npm run test:e2e -- tests/e2e/site.spec.ts
  elif [[ "$SCENARIO" == empty ]]; then
    test ! -e dist/projects
  fi
done

# Verify that a synthetic credential in the build blocks upload.
echo 'fixture-cloudflare-only' > dist/leak-check.txt
if node --import "$fixture" scripts/check-artifact.mjs > "$tmp/check.log" 2>&1; then exit 1; fi
grep -q 'Private value found' "$tmp/check.log"

export SCENARIO=partial
if build > "$tmp/build.log" 2>&1; then exit 1; fi
grep -q 'Halaman repo tidak lengkap' "$tmp/build.log"
echo 'Release rehearsal passed'
