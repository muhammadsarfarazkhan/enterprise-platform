# Deployment Steps

1. Create production Supabase PostgreSQL project.
2. Create Redis production instance.
3. Configure secrets in CI/CD provider.
4. Run Prisma migrations with `pnpm db:deploy`.
5. Build Docker images per app.
6. Deploy backend API with at least 3 replicas.
7. Deploy web apps to Vercel or Kubernetes.
8. Configure WebSocket sticky sessions or Redis socket adapter.
9. Enable logs, metrics, alerts, backups, and uptime checks.
10. Run seed only for non-production demo environments.
