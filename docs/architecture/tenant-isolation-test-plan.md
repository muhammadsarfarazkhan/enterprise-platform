# Tenant Isolation Test Plan

## Rules

- Every tenant-owned model must contain `tenantId`.
- Backend services must read `tenantId` from the authenticated user.
- Request bodies must never control tenant ownership.
- Cross-tenant reads must return 404 or 403.
- Background jobs must include tenant context in payloads.
- File storage keys must include tenant id.

## Automated checks

```bash
pnpm test:tenant
psql "$DATABASE_URL" -f scripts/tenant-isolation-check.sql
```

## Manual staging checks

1. Create Tenant A and Tenant B.
2. Create one admin, dealer, technician, and customer in each tenant.
3. Attempt reads using IDs from the other tenant.
4. Attempt body-level tenant override on create/update endpoints.
5. Attempt file access by swapping IDs or storage keys.
6. Confirm audit logs remain tenant scoped.
