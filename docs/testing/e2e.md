# E2E Testing

## Backend E2E

Backend E2E tests are located in `apps/backend-api/test`.

Run:

```bash
pnpm db:migrate
pnpm db:seed
pnpm test:backend:e2e
```

Covered flows:

- Auth login, `/me`, refresh rotation, refresh reuse rejection.
- Tenant isolation for reads and tenant override attempts.
- Payment charge idempotency and refunds.
- Warranty creation idempotency after job completion.

## Browser/API E2E

Playwright tests are located in `apps/e2e/tests`.

Run:

```bash
pnpm --filter e2e-tests exec playwright install --with-deps chromium
E2E_ADMIN_URL=http://localhost:3000 E2E_API_URL=http://localhost:4000/api/v1 pnpm test:e2e
```

## CI expectation

All backend E2E tests must pass before release. Browser E2E should run against staging before production deploy.
