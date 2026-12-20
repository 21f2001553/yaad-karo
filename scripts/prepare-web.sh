#!/usr/bin/env bash
# Post-process the static web export in dist/ for hosting under a sub-path.
set -euo pipefail
BASE="${EXPO_BASE_URL:-}"
if [ -n "$BASE" ]; then
  sed -i "s#href=\"/manifest.json\"#href=\"$BASE/manifest.json\"#; s#href=\"/apple-touch-icon.png\"#href=\"$BASE/apple-touch-icon.png\"#" dist/index.html
  sed -i "s#\"id\": \"/\"#\"id\": \"$BASE/\"#; s#\"start_url\": \"/\"#\"start_url\": \"$BASE/\"#; s#\"scope\": \"/\"#\"scope\": \"$BASE/\"#; s#\"src\": \"/#\"src\": \"$BASE/#g; s#\"url\": \"/#\"url\": \"$BASE/#g" dist/manifest.json
fi
# Social preview links point at the host this copy is deployed to.
if [ -n "${SITE_URL:-}" ]; then
  sed -i "s#https://21f2001553.github.io/yaad-karo/#$SITE_URL#g" dist/index.html
fi
# Single-page app: serve the app for every unknown path. Cloudflare Pages does
# this itself when there is no 404.html, so SPA_FALLBACK=0 skips the copy.
if [ "${SPA_FALLBACK:-1}" = "1" ]; then
  cp dist/index.html dist/404.html
fi
# Every public page gets its own copy too, so links such as /privacy answer
# 200 instead of the 404 fallback (link previews, search engines and Google's
# OAuth review all need a real 200 for the Privacy Policy and Terms).
for route in calendar family settings about features join premium support privacy terms acknowledgements sign-in; do
  cp dist/index.html "dist/$route.html"
done
touch dist/.nojekyll
