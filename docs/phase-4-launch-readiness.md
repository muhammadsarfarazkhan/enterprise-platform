# Phase 4 Launch Readiness

Phase 4 converts the production-grade foundation into a launch-ready operating package. It adds repeatable verification, rollback, backup/restore, load testing, tenant isolation checks, and incident runbooks.

## Added

- Backend E2E tests for auth refresh rotation, tenant isolation, payments, and warranty automation.
- Playwright flows for auth/RBAC, idempotent payments, and admin portal smoke coverage.
- Production preflight script.
- API smoke test script.
- Security headers check.
- k6 load test profile.
- PostgreSQL backup, restore, and restore verification scripts.
- Kubernetes ingress, network policy, PDB, backup CronJob, namespace, and ServiceMonitor manifests.
- Operational docs for launch, incidents, rollback, backups, security, and load testing.
- Additional database indexes and constraints for launch safety.

## Launch gate

Before production launch, all of these must pass against staging:

```bash
pnpm preflight
pnpm db:deploy
pnpm test
pnpm test:backend:e2e
pnpm test:e2e
API_URL=https://staging-api.example.com/api/v1 pnpm smoke
API_URL=https://staging-api.example.com/api/v1 pnpm load:k6
URL=https://staging-api.example.com/api/v1/health/live pnpm security:headers
```

## Acceptance criteria

- P95 API latency under 500ms for the baseline load profile.
- Failed request rate below 1% in k6 smoke load.
- No cross-tenant data access in tenant-isolation tests.
- Token refresh reuse is rejected.
- Payment idempotency returns the same transaction for repeated keys.
- Backups are restorable into an isolated database.
- Rollback procedure has been rehearsed in staging.
