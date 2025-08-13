# GoGet Backend (Phase 1)

Tech: Node.js (TypeScript) + Express + Prisma (SQLite dev)

## Setup

- Copy `.env.example` to `.env` and adjust
- Install deps and generate client:

```
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

API: http://localhost:4000
Docs: http://localhost:4000/docs

## Key Endpoints

- POST /api/auth/register { email, password, fullName, phone? }
- POST /api/auth/login { email, password }
- GET  /api/auth/me
- PUT  /api/users/profile
- CRUD /api/users/addresses
- POST /api/vendors/onboard
- GET/PUT /api/vendors/me|/profile
- GET/POST/PUT/DEL /api/products
- POST /api/orders { items:[{productId,quantity}], addressId? }
- GET  /api/orders
- GET/POST /api/wallet, /api/wallet/fund, /api/wallet/spend, /api/wallet/transfer
- POST /api/airtime/buy

Notes: Payments and airtime are simulated; integrate real providers in Phase 2.