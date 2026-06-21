# Environment Management

Use separate Supabase projects, Redis instances, and secrets per environment.

## Environments

- Development: local Docker services
- Staging: production-like infra with test payment providers
- Production: isolated database, strict secrets, observability, backups

## Required secrets

- `DATABASE_URL`
- `DIRECT_URL`
- `REDIS_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
