#!/usr/bin/env bash
set -euo pipefail

API_URL="${API_URL:-${E2E_API_URL:-http://localhost:4000/api/v1}}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@protectgroup-platform.com}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-Password123!}"

echo "Running smoke test against $API_URL"

curl -fsS "$API_URL/health/live" >/dev/null
curl -fsS "$API_URL/health/ready" >/dev/null

TOKEN=$(curl -fsS -X POST "$API_URL/auth/login" \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).accessToken||''))")

if [[ -z "$TOKEN" ]]; then
  echo "Smoke test failed: no access token returned" >&2
  exit 1
fi

curl -fsS "$API_URL/auth/me" -H "Authorization: Bearer $TOKEN" >/dev/null
curl -fsS "$API_URL/metrics" >/dev/null

echo "Smoke test passed."
