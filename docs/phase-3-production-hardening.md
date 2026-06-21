# Phase 3 Production Hardening

This phase moves the platform from a strong internal foundation into cloud-ready production boundaries.

## Added

- S3-compatible storage provider using AWS SDK.
- Local storage provider retained for development.
- Upload validation for file type and size.
- `FileAsset` table for auditable file metadata.
- SMTP email provider.
- Twilio SMS provider.
- Expo push provider.
- Console notification providers for local development.
- Notification delivery attempts table.
- Prometheus metrics endpoint at `/api/v1/metrics`.
- Structured HTTP logging with request IDs.
- Global tenant boundary guard.
- Tenant query helper for service-level isolation.
- Kubernetes ConfigMap, Secret example, HPA, metrics annotations.
- Playwright E2E test app.
- CI checks for migrations, linting, type checking, tests, and package audit.

## Production notes

Use `STORAGE_DRIVER=s3` in staging and production. Keep uploaded files scoped under `tenants/{tenantId}/...` so bucket lifecycle policies, audits, and future tenant exports are easier.

Use `EMAIL_PROVIDER=smtp`, `SMS_PROVIDER=twilio`, and `PUSH_PROVIDER=expo` only after real provider credentials are configured.

The `/metrics` endpoint is intended for private network scraping by Prometheus. Do not expose it publicly without network policy or ingress restrictions.
