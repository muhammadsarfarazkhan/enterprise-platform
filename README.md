# Enterprise SaaS Platform

A production-oriented full-stack monorepo for a multi-tenant SaaS ecosystem covering admin, dealer, customer, technician, eCommerce, bookings, warranties, payments, notifications, inventory, reporting, and analytics.

## Stack

- Turborepo + pnpm workspaces
- TypeScript everywhere
- Next.js apps for Admin, Dealer, Customer, and eCommerce
- Expo React Native technician app
- NestJS backend API
- Supabase PostgreSQL via Prisma
- Redis for cache, rate limits, queues, and real-time support
- JWT + refresh tokens + RBAC permissions
- Docker, CI/CD, docs, seed data

## Quick start

```bash
pnpm install
cp .env.example .env
pnpm docker:dev
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@protectgroup-platform.com | Password123! |
| Dealer | dealers@protectgroup-network.com | Password123! |
| Technician | technicians@fieldservice-app.com | Password123! |
| Customer | customers@lockpay-services.com | Password123! |

## Apps

- `apps/admin-dashboard` - enterprise admin console
- `apps/dealer-portal` - dealer business portal
- `apps/customer-portal` - customer self-service portal
- `apps/technician-mobile` - Expo field worker app
- `apps/backend-api` - NestJS API
- `apps/ecommerce-store` - storefront

## Packages

- `packages/ui` - shared components
- `packages/database` - Prisma schema, migrations, seed data
- `packages/auth` - shared auth helpers
- `packages/config` - typed env config
- `packages/validation` - Zod schemas
- `packages/types` - domain types
- `packages/utils` - reusable utilities
- `packages/api-client` - typed API client
- `packages/permissions` - RBAC permissions matrix

## Architecture

See `docs/architecture/system-design.md` and `docs/workflows/warranty-automation.md`.


## Phase 2 Production Hardening

The zip now includes Stripe webhook handling, idempotent payments, refunds, job file uploads, warranty PDF certificates, BullMQ notification queue, Redis-backed WebSocket scaling, stored refresh-token rotation, expanded admin pages, and a richer technician mobile workflow. See `docs/phase-2-production-hardening.md`.


## Production Hardening Progress

### Phase 1
- Env validation, auth hardening, RBAC, audit logs, request IDs, health checks, Docker/Kubernetes probes.

### Phase 2
- Stripe payments/webhooks, refund structure, file uploads, warranty PDF generation, BullMQ notifications, Redis WebSocket scaling, admin module pages.

### Phase 3
- S3-compatible uploads, file asset registry, SMTP/Twilio/Expo notification providers, notification delivery attempts, Prometheus metrics, structured logs, tenant boundary guard, Kubernetes HPA/config/secrets, and Playwright E2E scaffold.

Current status: production-grade codebase foundation with provider integrations and operational guardrails. Before launch, run full E2E, load, security, and tenant-isolation tests against the selected cloud environment.


### Phase 4
- Launch readiness: backend E2E tests, Playwright flows, production preflight, smoke tests, security header checks, k6 load tests, backup/restore scripts, tenant-isolation SQL checks, Kubernetes ingress/network policy/PDB/backup CronJob, and launch/incident/rollback runbooks.

## Launch readiness commands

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

Current status: production-grade foundation with launch readiness tooling. Final production use still requires real cloud secrets, provider credentials, staging verification, security review, and load testing against your target infrastructure.


## Phase 5 product completion

This build includes real product workflow surfaces: service catalog, booking events, technician availability, inventory movements, cart/checkout/orders, warranty claims, dealer commissions, and role-aware portal APIs. See `docs/phase-5-product-completion.md`.
