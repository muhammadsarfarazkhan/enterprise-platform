# Production Deployment Runbook

## 1. Build

```bash
pnpm install --frozen-lockfile
pnpm preflight
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## 2. Database

```bash
pnpm db:deploy
```

## 3. Deploy

```bash
kubectl apply -f infra/deployment/kubernetes/namespace.yaml
kubectl apply -f infra/deployment/kubernetes/configmap.yaml
kubectl apply -f infra/deployment/kubernetes/secrets.example.yaml
kubectl apply -f infra/deployment/kubernetes/backend-api.yaml
kubectl apply -f infra/deployment/kubernetes/hpa.yaml
kubectl apply -f infra/deployment/kubernetes/pdb.yaml
kubectl apply -f infra/deployment/kubernetes/network-policy.yaml
kubectl apply -f infra/deployment/kubernetes/ingress.yaml
```

Replace `secrets.example.yaml` with real sealed secrets or your cloud secret manager integration.

## 4. Verify

```bash
kubectl -n enterprise-platform rollout status deploy/backend-api
API_URL=https://api.example.com/api/v1 pnpm smoke
URL=https://api.example.com/api/v1/health/live pnpm security:headers
```

## 5. Monitor

Watch for 30 minutes after release:

- Error rate.
- P95/P99 latency.
- Database connections.
- Redis latency.
- Notification queue depth.
- Payment webhook failures.
- Auth failures.
