#!/usr/bin/env bash
# Deploys the email-alerts Worker to Cloudflare. Run by .github/workflows/worker.yml.
# Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID; BREVO_API_KEY and
# ALERT_FROM_EMAIL are optional (without them the Worker only logs emails).
set -euo pipefail
cd "$(dirname "$0")/../worker"

DB_NAME=yaad-karo
WORKER_NAME=yaad-karo-alerts
API="https://api.cloudflare.com/client/v4"

cf() { curl -sS -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" -H "Content-Type: application/json" "$@"; }
field() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);const v=new Function("j","return "+process.argv[1])(j);process.stdout.write(v==null?"":String(v))})' "$1"; }
fail() { echo "::error::$1"; exit 1; }

# 1. Check the token and account up front, with a clear message for each problem.
[ "$(cf "$API/user/tokens/verify" | field 'j.success')" = "true" ] ||
  fail "Cloudflare rejected CLOUDFLARE_API_TOKEN. Create a new token and update the secret."
ACCOUNT_OK="$(cf "$API/accounts/$CLOUDFLARE_ACCOUNT_ID" | field 'j.success')"
[ "$ACCOUNT_OK" = "true" ] ||
  fail "The token can't see account CLOUDFLARE_ACCOUNT_ID. Check the account ID (Cloudflare dashboard > Account home > ⋯ > Copy account ID) and that the token's Account Resources include this account."
D1_LIST="$(cf "$API/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database?name=$DB_NAME")"
[ "$(printf '%s' "$D1_LIST" | field 'j.success')" = "true" ] ||
  fail "The token has no D1 permission. Edit the token and add: Account > D1 > Edit."

# 2. Find or create the database.
ID="$(printf '%s' "$D1_LIST" | field "(j.result.find(d=>d.name==='$DB_NAME')||{}).uuid")"
if [ -z "$ID" ]; then
  echo "Creating D1 database $DB_NAME"
  ID="$(cf -X POST "$API/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database" -d "{\"name\":\"$DB_NAME\"}" | field 'j.result&&j.result.uuid')"
  [ -n "$ID" ] || fail "Could not create the D1 database."
fi
echo "D1 database: $ID"
sed -i "s/^database_id = .*/database_id = \"$ID\"/" wrangler.toml

npx wrangler d1 migrations apply "$DB_NAME" --remote

# 3. Deploy.
SUB="$(../scripts/workers-subdomain.sh)"
[ -n "$SUB" ] || fail "This Cloudflare account has no workers.dev subdomain yet. Open Workers & Pages in the Cloudflare dashboard once to pick one, then re-run."
URL="https://$WORKER_NAME.$SUB.workers.dev"

npx wrangler deploy --var "PUBLIC_URL:$URL"

if [ -n "${BREVO_API_KEY:-}" ]; then printf '%s' "$BREVO_API_KEY" | npx wrangler secret put BREVO_API_KEY; fi
if [ -n "${ALERT_FROM_EMAIL:-}" ]; then printf '%s' "$ALERT_FROM_EMAIL" | npx wrangler secret put ALERT_FROM_EMAIL; fi

echo "Email alerts API: $URL"
sleep 5
curl -fsS "$URL/api/health" && echo
