# Security Checklist

## Authentication

- Access tokens are short lived.
- Refresh tokens are hashed at rest.
- Refresh token reuse is rejected.
- Logout revokes refresh tokens.
- Suspended users cannot authenticate.

## Authorization

- Every protected endpoint uses JWT guard.
- Sensitive endpoints use RBAC permissions.
- Tenant id is derived from the authenticated user, not from request bodies.
- Cross-tenant reads return not found or forbidden.

## Payments

- Stripe webhooks verify signatures.
- Idempotency keys are stored per tenant.
- Duplicate webhook events are ignored.
- Refunds are audited.

## Uploads

- File size is limited.
- Allowed content types are explicit.
- Storage keys are tenant scoped.
- Private files are not exposed without authorization.

## API hardening

- Helmet security headers enabled.
- CORS allow-list configured.
- Validation pipe rejects unknown fields.
- Rate limiting enabled.
- Request IDs included in logs.
- Audit logs capture mutating actions.

## Pre-launch commands

```bash
pnpm preflight
pnpm test:tenant
URL=https://api.example.com/api/v1/health/live pnpm security:headers
```
