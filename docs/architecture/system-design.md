# System Design

## Overview

The platform is a multi-tenant SaaS ecosystem built with a modular monorepo. Every business entity carries `tenantId` so the system can support multiple companies, locations, business divisions, and future verticals.

## Applications

- Admin Dashboard: internal operations, reporting, user management, dealer/technician controls.
- Dealer Portal: dealer bookings, customers, sales, commissions, and payments.
- Customer Portal: bookings, service history, warranties, claims, and payments.
- Technician Mobile: field workflow with job status, notes, images, checklists, parts used, and signatures.
- eCommerce Store: product catalog and future order flows.
- Backend API: central NestJS service with modules by bounded context.

## Data Flow

1. Customer or dealer creates booking.
2. Backend checks technician availability.
3. Booking is assigned and job is created.
4. WebSocket notification is sent to technician.
5. Technician updates job status from mobile app.
6. Job completion triggers warranty automation.
7. Customer/dealer/admin receive real-time updates.
8. Reporting module aggregates operational and financial metrics.

## Scalability

- Tenant-aware schema and indexes.
- Stateless API instances behind a load balancer.
- Redis for rate limits, queues, cache, and socket adapter.
- PostgreSQL/Supabase with migrations and read replica option.
- Payment provider abstraction for future gateways.
- Modular packages to prevent duplication.
