# Database Design

The database uses Supabase PostgreSQL with Prisma ORM.

## Core principles

- `tenantId` on all tenant-owned data.
- CUID primary keys.
- Unique constraints scoped by tenant where needed.
- Audit logs for sensitive operations.
- Explicit enums for workflow states.

## Main tables

- tenants
- users
- refresh_tokens
- dealers
- technicians
- customers
- bookings
- jobs
- job_attachments
- warranties
- products
- inventory_stock
- inventory_movements
- invoices
- payments
- refunds
- disputes
- notifications
- audit_logs

See `packages/database/prisma/schema.prisma` for the full schema.
