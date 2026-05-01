# E-Commerce + CRM System

A full Pakistani fashion e-commerce platform with customer-facing store and admin CRM.

## Architecture

**Monorepo (pnpm workspaces):**
- `artifacts/store` — Customer-facing React/Vite store (previewPath: `/`)
- `artifacts/crm` — Admin CRM panel React/Vite (previewPath: `/crm/`)
- `artifacts/api-server` — Express 5 API server (path: `/api`)
- `lib/db` — Drizzle ORM + PostgreSQL schemas (`@workspace/db`)
- `lib/api-spec` — OpenAPI 3.1 spec (`lib/api-spec/openapi.yaml`)
- `lib/api-client-react` — Generated React Query hooks (`@workspace/api-client-react`)
- `lib/api-zod` — Generated Zod schemas (`@workspace/api-zod`)

## Brand

**Store name:** Terracotta.
**Theme:** Warm earthy — terracotta (#C4714A), beige, sand, ivory
**Target market:** Pakistani women's clothing (kurtas, suits, dupattas, accessories)

## Admin Credentials

- Email: `admin@store.com`
- Password: `admin123`

## Database Schema (Drizzle)

Tables: `customers`, `categories`, `products`, `bundles`, `orders`, `reviews`, `coupons`, `campaigns`, `announcements`, `payment_settings`, `ad_platforms`, `ad_campaigns`, `blasts`, `cart_sessions`, `cart_items`, `wishlist`

## Auth

JWT-based. Token stored in localStorage. Passed as `Authorization: Bearer <token>` header. `SESSION_SECRET` env var used as JWT secret.

## Payment Methods

EasyPaisa, JazzCash, Bank Transfer, COD (Rs. 150 fee).

## Key API Endpoints

- `POST /api/auth/register` — Customer registration
- `POST /api/auth/login` — Login (returns JWT + user)
- `GET /api/products` — Product listing with filters (category, search, minPrice, maxPrice, onSale, sort)
- `GET /api/products/featured` — Featured products
- `GET /api/products/sale` — Sale products
- `GET /api/cart` — Cart (session-based or user-based)
- `POST /api/orders` — Place order
- `POST /api/coupons/validate` — Validate coupon code
- `GET /api/announcements/active` — Active announcement banners
- `GET /api/payment-settings` — Payment methods config
- `GET /api/admin/dashboard/stats` — Admin dashboard stats (requires admin auth)
- `GET /api/admin/orders` — All orders (admin)
- `POST /api/admin/orders/:id/approve` — Approve payment proof
- `POST /api/admin/orders/:id/reject` — Reject order
- `GET /api/admin/analytics/sales` — Sales analytics
- `GET /api/admin/ad-platforms` — Ad platform connections
- `GET /api/admin/blasts` — Marketing blasts

## Running Services

- API Server: port from `PORT` env (workflow: `artifacts/api-server: API Server`)
- Store: port from `PORT` env (workflow: `artifacts/store: web`)
- CRM: port from `PORT` env (workflow: `artifacts/crm: web`)

## Build Commands

- DB push: `pnpm --filter @workspace/db run push`
- API build: `pnpm --filter @workspace/api-server run build`
- Codegen: `pnpm --filter @workspace/api-spec run codegen`
- Seed: `pnpm --filter @workspace/scripts run seed`

## Seeded Data

- Admin user: admin@store.com / admin123
- 2 test customers
- 4 categories: Kurtas, Dupatta & Scarves, Lawn Suits, Accessories
- 8 products with images, sizes, colors
- 4 payment methods (EasyPaisa, JazzCash, Bank, COD)
- 1 announcement banner
- 3 coupons: WELCOME10, FLAT200, SUMMER20
- 3 ad platform entries (Facebook, Google, TikTok) — disconnected
