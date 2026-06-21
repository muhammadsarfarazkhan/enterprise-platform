# API Documentation

The backend exposes Swagger/OpenAPI at:

```text
http://localhost:4000/docs
```

Base API prefix:

```text
/api/v1
```

## Core endpoints

- `POST /api/v1/auth/login`
- `GET /api/v1/reports/dashboard`
- `GET /api/v1/bookings`
- `POST /api/v1/bookings`
- `PATCH /api/v1/bookings/:id/assign-technician`
- `PATCH /api/v1/bookings/:id/reschedule`
- `GET /api/v1/jobs/assigned`
- `PATCH /api/v1/jobs/:id/status`
- `GET /api/v1/warranties`
- `POST /api/v1/payments/charge`

## Phase 5 product workflow endpoints

- `GET /api/v1/portal/dashboard`
- `GET /api/v1/portal/bookings`
- `GET /api/v1/portal/warranties`
- `GET /api/v1/portal/invoices`
- `GET /api/v1/catalog/services`
- `POST /api/v1/catalog/services`
- `GET /api/v1/catalog/products`
- `GET /api/v1/bookings/availability?scheduledDate=<iso>`
- `PATCH /api/v1/bookings/:id/cancel`
- `POST /api/v1/inventory/:id/movements`
- `GET /api/v1/orders`
- `GET /api/v1/orders/cart`
- `POST /api/v1/orders/cart`
- `POST /api/v1/orders/checkout`
- `PATCH /api/v1/orders/:id/status`
- `POST /api/v1/warranties/:id/claims`
- `PATCH /api/v1/warranties/claims/:claimId`
- `GET /api/v1/dealers/commissions`
- `PATCH /api/v1/dealers/commissions/:id/approve`
- `PATCH /api/v1/dealers/commissions/:id/paid`
