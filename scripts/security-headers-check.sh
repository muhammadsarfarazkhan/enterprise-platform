#!/usr/bin/env bash
set -euo pipefail

URL="${URL:-${API_URL:-http://localhost:4000/api/v1}/health/live}"
HEADERS=$(mktemp)
trap 'rm -f "$HEADERS"' EXIT

curl -fsS -D "$HEADERS" -o /dev/null "$URL"

check_header() {
  local name="$1"
  if ! grep -iq "^$name:" "$HEADERS"; then
    echo "Missing expected security header: $name" >&2
    cat "$HEADERS" >&2
    exit 1
  fi
}

check_header "X-DNS-Prefetch-Control"
check_header "X-Frame-Options"
check_header "X-Content-Type-Options"
check_header "Referrer-Policy"

echo "Security header check passed for $URL"
