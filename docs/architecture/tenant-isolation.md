# Tenant Isolation

Every business entity carries a `tenantId`. API services must scope reads and writes by the authenticated user's tenant.

## Runtime controls

1. JWT payload includes `tenantId`.
2. `TenantBoundaryGuard` blocks requests where `x-tenant-id`, route params, query params, or body tenant IDs do not match the authenticated tenant.
3. Service methods use tenant-scoped Prisma queries, for example:

```ts
await prisma.booking.findFirst({ where: { id: bookingId, tenantId: user.tenantId } });
```

## Rules

- Never use `findUnique({ where: { id } })` for tenant-owned resources unless followed by an explicit tenant assertion.
- Prefer `findFirst({ where: { id, tenantId } })` for tenant-owned resources.
- Never trust `tenantId` from request body for regular users.
- Background jobs must carry tenant context in job payloads.
- File keys must include tenant scope: `tenants/{tenantId}/...`.
