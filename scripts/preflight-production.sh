#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

required=(
  "package.json"
  "pnpm-workspace.yaml"
  "turbo.json"
  "apps/backend-api/src/main.ts"
  "packages/database/prisma/schema.prisma"
  ".env.production.example"
  "infra/deployment/kubernetes/backend-api.yaml"
  "infra/deployment/kubernetes/hpa.yaml"
  "docs/operations/launch-checklist.md"

  "apps/backend-api/src/modules/portal/portal.module.ts"
  "apps/backend-api/src/modules/orders/orders.module.ts"
  "apps/backend-api/src/modules/catalog/catalog.module.ts"
  "docs/phase-5-product-completion.md"
)

for file in "${required[@]}"; do
  if [[ ! -f "$file" ]]; then
    echo "Missing required production file: $file" >&2
    exit 1
  fi
done

if grep -R "TODO: production" apps packages infra docs >/dev/null 2>&1; then
  echo "Found unresolved production TODO markers" >&2
  exit 1
fi

node - <<'NODE'
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const requiredScripts = ['build','lint','typecheck','test','test:e2e','test:backend:e2e','preflight','smoke','db:backup','db:restore'];
const missing = requiredScripts.filter((script) => !pkg.scripts?.[script]);
if (missing.length) {
  console.error(`Missing package scripts: ${missing.join(', ')}`);
  process.exit(1);
}
NODE

echo "Production preflight structure check passed."
