#!/usr/bin/env bash
set -euo pipefail

test -f package.json
test -f pnpm-workspace.yaml
test -f packages/database/prisma/schema.prisma
test -f apps/backend-api/src/main.ts
test -f apps/backend-api/src/common/storage/s3-storage.provider.ts
test -f apps/backend-api/src/common/observability/metrics.controller.ts
test -f apps/backend-api/src/common/guards/tenant-boundary.guard.ts
test -f apps/e2e/playwright.config.ts
test -f infra/deployment/kubernetes/backend-api.yaml
test -f infra/deployment/kubernetes/hpa.yaml

echo "Structure check passed"
