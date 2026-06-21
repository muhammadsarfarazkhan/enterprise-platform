# Phase 2 Production Hardening

This phase adds concrete production guardrails and working infrastructure hooks beyond the initial scaffold.

## Added

- Stripe PaymentIntent charge flow.
- Stripe webhook endpoint with signature verification and duplicate event protection.
- Payment idempotency through `Idempotency-Key`.
- Refund API structure with provider abstraction.
- Job file upload endpoint with local storage adapter and future S3 boundary.
- Job attachment metadata: content type and storage key.
- Warranty PDF certificate generation.
- Notification delivery queue using BullMQ + Redis.
- Socket.IO Redis adapter for horizontal real-time scaling.
- Stored refresh-token rotation with logout and `/auth/me`.
- Admin app shell and module pages.
- Technician mobile workflow screen.
- Expanded environment validation.
- Static file serving for uploaded assets.

## Important Production Checklist Still Remaining

Before serving real customers, complete these items:

1. Replace local file storage with S3/R2/GCS in production.
2. Add real email/SMS/push provider implementations inside `NotificationQueueService`.
3. Add E2E tests for auth, bookings, payments, job completion, and warranties.
4. Add observability: structured logs, metrics, traces, and alerting.
5. Add cloud-specific deployment manifests and secrets management.
6. Run load tests against WebSockets, booking assignment, and reporting endpoints.
7. Run security testing against auth, uploads, RBAC, webhooks, and tenant boundaries.

## Stripe Webhook Route

`POST /api/v1/payments/webhooks/stripe`

Required environment variables:

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`

## Upload Route

`POST /api/v1/jobs/:id/upload`

Multipart field:

- `file`
- optional `type`

The default local file URL is based on `PUBLIC_FILE_BASE_URL`.

## Warranty Certificate

`GET /api/v1/warranties/:jobId/certificate`

Returns a generated PDF certificate for the completed job warranty.
