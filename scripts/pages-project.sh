#!/usr/bin/env bash
# Makes sure the Cloudflare Pages project exists and prints its *.pages.dev
# domain as a step output. Warns (instead of failing) when the token lacks
# the "Cloudflare Pages: Edit" permission, so the rest of CI stays green.
set -uo pipefail
API="https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects"
AUTH=(-H "Authorization: Bearer $CLOUDFLARE_API_TOKEN")
OUT="${GITHUB_OUTPUT:-/dev/stdout}"

field() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s);const v=process.argv[1].split(".").reduce((o,k)=>o?.[k],j);process.stdout.write(v==null?"":String(v))}catch{}})' "$1"; }

body="$(curl -sS "${AUTH[@]}" "$API/$PROJECT")"
if [ "$(echo "$body" | field success)" != "true" ]; then
  echo "Project $PROJECT not readable ($(echo "$body" | field errors.0.message)); trying to create it"
  body="$(curl -sS "${AUTH[@]}" -H 'Content-Type: application/json' -X POST "$API" \
    -d "{\"name\":\"$PROJECT\",\"production_branch\":\"main\"}")"
fi
if [ "$(echo "$body" | field success)" != "true" ]; then
  echo "::warning::Could not use Cloudflare Pages: $(echo "$body" | field errors.0.message). Add the 'Cloudflare Pages: Edit' permission to the API token, then re-run this workflow."
  echo "ok=0" >> "$OUT"
  exit 0
fi
domain="$(echo "$body" | field result.subdomain)"
echo "Pages project $PROJECT serves https://$domain/"
echo "ok=1" >> "$OUT"
echo "domain=$domain" >> "$OUT"
