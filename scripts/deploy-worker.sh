#!/usr/bin/env bash
# Deploys the email-alerts Worker to Cloudflare. Run by .github/workflows/worker.yml.
# Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID; BREVO_API_KEY and
# ALERT_FROM_EMAIL are optional (without them the Worker only logs emails).
set -euo pipefail
cd "$(dirname "$0")/../worker"

DB_NAME=yaad-karo
WORKER_NAME=yaad-karo-alerts

db_id() {
  npx wrangler d1 list --json | node -e '
    let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{
      const db=JSON.parse(s).find(d=>d.name===process.argv[1]);
      process.stdout.write(db?db.uuid:"");
    })' "$DB_NAME"
}

ID="$(db_id)"
if [ -z "$ID" ]; then
  echo "Creating D1 database $DB_NAME"
  npx wrangler d1 create "$DB_NAME" >/dev/null
  ID="$(db_id)"
fi
echo "D1 database: $ID"
sed -i "s/^database_id = .*/database_id = \"$ID\"/" wrangler.toml

npx wrangler d1 migrations apply "$DB_NAME" --remote

SUB="$(./../scripts/workers-subdomain.sh)"
if [ -z "$SUB" ]; then
  echo "::error::This Cloudflare account has no workers.dev subdomain yet. Open Workers & Pages in the Cloudflare dashboard once to pick one, then re-run."
  exit 1
fi
URL="https://$WORKER_NAME.$SUB.workers.dev"

npx wrangler deploy --var "PUBLIC_URL:$URL"

if [ -n "${BREVO_API_KEY:-}" ]; then printf '%s' "$BREVO_API_KEY" | npx wrangler secret put BREVO_API_KEY; fi
if [ -n "${ALERT_FROM_EMAIL:-}" ]; then printf '%s' "$ALERT_FROM_EMAIL" | npx wrangler secret put ALERT_FROM_EMAIL; fi

echo "Email alerts API: $URL"
curl -fsS "$URL/api/health" && echo
