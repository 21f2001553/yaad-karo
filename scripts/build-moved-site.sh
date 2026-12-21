#!/usr/bin/env bash
# Builds the tiny forwarding site for the old address
# (21f2001553.github.io/yaad-karo) into dist-moved/. Every route answers with
# the same page, which forwards to the same route on the new address and
# carries the visitor's saved reminders along (see scripts/moved-site/move.js).
set -euo pipefail
OUT="${1:-dist-moved}"
rm -rf "$OUT" && mkdir -p "$OUT"
cp scripts/moved-site/index.html scripts/moved-site/move.js scripts/moved-site/sw.js "$OUT/"
cp scripts/moved-site/index.html "$OUT/404.html"
for route in calendar family settings about features join premium support privacy terms acknowledgements sign-in; do
  cp scripts/moved-site/index.html "$OUT/$route.html"
done
touch "$OUT/.nojekyll"
