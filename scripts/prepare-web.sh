#!/usr/bin/env bash
# Post-process the static web export in dist/ for hosting under a sub-path.
set -euo pipefail
BASE="${EXPO_BASE_URL:-}"
if [ -n "$BASE" ]; then
  sed -i "s#href=\"/manifest.json\"#href=\"$BASE/manifest.json\"#; s#href=\"/apple-touch-icon.png\"#href=\"$BASE/apple-touch-icon.png\"#" dist/index.html
  sed -i "s#\"start_url\": \"/\"#\"start_url\": \"$BASE/\"#; s#\"src\": \"/#\"src\": \"$BASE/#g" dist/manifest.json
fi
# Single-page app: serve the app for every unknown path.
cp dist/index.html dist/404.html
touch dist/.nojekyll
