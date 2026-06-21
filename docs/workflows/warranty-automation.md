# Warranty Automation Workflow

1. Technician completes job from the mobile app.
2. Backend validates the job belongs to the technician and tenant.
3. Job status becomes `COMPLETED`.
4. Booking status becomes `COMPLETED`.
5. Warranty service creates a warranty record using tenant code and job ID.
6. Warranty expiry is calculated with the configured warranty term.
7. Certificate URL is generated.
8. Customer notification is emitted through WebSockets and saved for in-app delivery.

The implementation lives in:

- `apps/backend-api/src/modules/jobs/jobs.service.ts`
- `apps/backend-api/src/modules/warranties/warranties.service.ts`
