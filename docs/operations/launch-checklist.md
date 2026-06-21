# Production Launch Checklist

## 1. Environment

- Production `.env` values match `.env.production.example`.
- `NODE_ENV=production`.
- JWT secrets are generated with at least 32 random characters.
- CORS origins contain only production domains.
- Stripe webhook endpoint and signing secret are configured.
- SMTP, SMS, push, storage, Redis, and database providers are verified.

## 2. Database

- `pnpm db:deploy` has run successfully.
- Seed data is not used for real production users unless intentionally retained as disabled accounts.
- Backup CronJob or managed provider backup is enabled.
- Restore has been tested into a separate database.
- `scripts/tenant-isolation-check.sql` returns zero missing tenant columns.

## 3. Security

- RBAC matrix reviewed by product owner.
- Tenant isolation E2E suite passes.
- Upload file type and size limits verified.
- API rate limits verified.
- Security headers verified.
- Stripe webhook signature verification tested.
- Secrets are stored in the cloud secret manager, not committed into git.

## 4. Reliability

- Liveness and readiness probes pass.
- HPA is enabled.
- PodDisruptionBudget is applied.
- Logs include request IDs.
- Metrics scrape is configured.
- Alerting routes are configured for API down, database down, high error rate, high latency, and queue failures.

## 5. Tests

- Unit tests pass.
- Backend E2E tests pass.
- Playwright E2E tests pass.
- k6 baseline load test passes.
- Smoke test passes after deployment.

## 6. Go/no-go decision

Launch only when every item above is green and the rollback owner is online.
