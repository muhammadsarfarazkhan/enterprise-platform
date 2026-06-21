# Observability

## Endpoints

- `/api/v1/health/live` for liveness.
- `/api/v1/health/ready` for readiness.
- `/api/v1/metrics` for Prometheus scraping.

## Logs

HTTP logs are structured JSON and include:

- requestId
- method
- URL
- statusCode
- durationMs
- userId
- tenantId

Use the request ID to correlate frontend reports, backend logs, and provider webhook events.

## Metrics

The backend exports Node.js process metrics and HTTP request counters/histograms with the prefix `enterprise_platform_`.
