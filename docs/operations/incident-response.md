# Incident Response Runbook

## Severity levels

- SEV1: full outage, data exposure, payment failure across tenants.
- SEV2: degraded core flow such as bookings, jobs, auth, payments, or notifications.
- SEV3: isolated tenant issue or non-critical feature failure.

## First 10 minutes

1. Assign incident commander.
2. Confirm affected service, tenant scope, and start time.
3. Check health endpoints, metrics, logs, queue depth, database, Redis, and payment provider status.
4. Freeze non-emergency deployments.
5. Decide rollback vs hotfix.

## Triage commands

```bash
kubectl -n enterprise-platform get pods
kubectl -n enterprise-platform describe deploy/backend-api
kubectl -n enterprise-platform logs deploy/backend-api --tail=200
curl -fsS https://api.example.com/api/v1/health/ready
curl -fsS https://api.example.com/api/v1/metrics
```

## Data exposure handling

1. Disable affected endpoint or rollback immediately.
2. Preserve logs and audit records.
3. Identify impacted tenants and records.
4. Rotate secrets if authorization boundary was compromised.
5. Prepare customer communication after scope is confirmed.

## Closure

- Timeline documented.
- Root cause documented.
- Corrective actions assigned.
- Tests added to prevent recurrence.
