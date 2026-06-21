# Load Testing

The baseline k6 profile checks API health endpoints under a small ramping load.

Run locally:

```bash
API_URL=http://localhost:4000/api/v1 pnpm load:k6
```

Run against staging:

```bash
API_URL=https://staging-api.example.com/api/v1 pnpm load:k6
```

## Launch thresholds

- `http_req_failed < 1%`
- `p95 < 500ms`
- `p99 < 1000ms`

## Expand before launch

Add scenario-specific scripts for:

- Login and refresh.
- Booking creation and scheduling.
- Technician job status updates.
- File uploads.
- Payment charge and webhook processing.
- Notification queue throughput.
