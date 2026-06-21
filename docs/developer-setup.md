# Developer Setup

## Prerequisites

- Node.js 22+
- pnpm
- Docker

## Steps

```bash
pnpm install
cp .env.example .env
pnpm docker:dev
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

## Local URLs

- Backend: `http://localhost:4000`
- Swagger: `http://localhost:4000/docs`
- Admin Dashboard: `http://localhost:3000`
- Dealer Portal: `http://localhost:3001`
- Customer Portal: `http://localhost:3002`
- eCommerce Store: `http://localhost:3003`
- Technician Mobile: Expo Dev Tools
