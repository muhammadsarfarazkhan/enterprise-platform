# Rollback Runbook

## Application rollback

1. Identify the last known-good image tag.
2. Roll back the deployment.

```bash
kubectl -n enterprise-platform rollout history deploy/backend-api
kubectl -n enterprise-platform rollout undo deploy/backend-api
kubectl -n enterprise-platform rollout status deploy/backend-api
```

3. Run smoke tests.

```bash
API_URL=https://api.example.com/api/v1 pnpm smoke
```

## Database rollback policy

Do not blindly reverse production migrations. Prefer forward fixes.

Use restore only when:

- Migration caused unrecoverable data corruption.
- Product owner approves data loss window.
- Backup restore has been verified in an isolated environment.

## Feature rollback

Use provider toggles before code rollback where possible:

- `PAYMENT_DEFAULT_PROVIDER=local` for emergency payment bypass in non-production only.
- `EMAIL_PROVIDER=console` and `SMS_PROVIDER=console` for provider outage testing.
- Disable affected route at ingress if necessary.
