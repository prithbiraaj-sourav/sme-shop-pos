# FnB HQ — Multi-Outlet F&B Management System

A centralised management platform where HQ controls the master menu and assigns items to outlets. Each outlet runs its own sales and inventory.

**Stack:** Node.js 20 · Express.js · TypeScript · PostgreSQL 16 · React 18 · TanStack Query · Tailwind CSS · Docker

---

## Table of Contents

1. [Setup Instructions](#setup-instructions)
2. [API Endpoints](#api-endpoints)
3. [Database Schema](#database-schema)
4. [Architecture](#architecture)
5. [Scaling Strategy](#scaling-strategy)
6. [Microservices Evolution](#microservices-evolution)
7. [Offline POS Strategy](#offline-pos-strategy)

---

## Setup Instructions

### Option A — Docker (recommended, zero local setup)

```sh
git clone <your-repo-url>
cd fnb-hq
docker compose --profile dev up --build
```

No local `npm install` required. Docker handles everything:

| What | Where |
|------|-------|
| Frontend (Vite dev server + HMR) | http://localhost:3000 |
| Backend API | http://localhost:4000 |
| Health check | http://localhost:4000/health |

On first boot the backend automatically runs database migrations and seeds sample data (3 outlets, 18 menu items across 8 categories).

**To add a new npm package:**
```sh
cd frontend && npm install <package>
docker compose --profile dev up --build   # rebuilds the image with the new dep
```

**To reset the database:**
```sh
docker compose --profile dev down -v
docker compose --profile dev up --build
```

**Production build** (Nginx serving compiled bundle):
```sh
docker compose --profile prod up --build
```

---

### Option B — Local without Docker

**Prerequisites:** Node.js 20+, PostgreSQL 16+

```sh
# 1. Backend
cd backend
cp .env.example .env          # edit DB_HOST, DB_USER, DB_PASSWORD if needed
npm install
npx ts-node src/migrations/run.ts
npx ts-node src/seeds/run.ts
npm run dev                   # starts on :4000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev                   # starts on :3000
```

## API Endpoints

Base path: `/api/v1`  
All responses: `{ success: boolean, data: T }`

### Outlets

| Method | Path | Body / Notes |
|--------|------|--------------|
| `GET` | `/outlets` | List all outlets |
| `GET` | `/outlets/:id` | Single outlet |
| `POST` | `/outlets` | `{ name, location? }` |
| `PATCH` | `/outlets/:id` | `{ name?, location?, is_active? }` |

### Master Menu (HQ)

| Method | Path | Body / Notes |
|--------|------|--------------|
| `GET` | `/menu-items` | All items — filter: `?category=Rice` |
| `GET` | `/menu-items/:id` | Single item |
| `POST` | `/menu-items` | `{ name, base_price, description?, category? }` |
| `PATCH` | `/menu-items/:id` | Any updatable field |

### Assignments

| Method | Path | Body / Notes |
|--------|------|--------------|
| `GET` | `/assignments` | All outlet ↔ item assignments |
| `POST` | `/assignments` | `{ outlet_id, menu_item_id, price_override? }` |
| `DELETE` | `/assignments/:outletId/:itemId` | Remove assignment |
| `GET` | `/outlets/:outletId/menu` | Menu visible to an outlet (effective price + stock) |

### Inventory

| Method | Path | Body / Notes |
|--------|------|--------------|
| `GET` | `/outlets/:outletId/inventory` | Current stock levels |
| `PUT` | `/outlets/:outletId/inventory` | `{ menu_item_id, quantity }` — set absolute quantity |

### Sales

| Method | Path | Body / Notes |
|--------|------|--------------|
| `POST` | `/sales` | `{ outlet_id, items: [{ menu_item_id, quantity }], notes? }` |
| `GET` | `/sales/:id` | Single sale with line items |
| `GET` | `/outlets/:outletId/sales` | Sale history — `?limit=50&offset=0` |

### Reports

| Method | Path | Notes |
|--------|------|-------|
| `GET` | `/reports/revenue` | Revenue per outlet — `?from=&to=` (ISO dates) |
| `GET` | `/reports/summary` | Global totals + avg order value |
| `GET` | `/reports/top-items` | Top 5 selling items across all outlets |
| `GET` | `/reports/top-items/:outletId` | Top 5 for one outlet |

---

## Database Schema

Full ERD with Mermaid diagram: [`docs/ERD.md`](docs/ERD.md)

### Tables

**`outlets`**
Represents each physical F&B location. `is_active` lets HQ soft-disable a branch without deleting its history.

**`menu_items`**
The master catalogue owned by HQ. Every item has a `base_price`. Items are not visible to any outlet until explicitly assigned.

**`outlet_menu_items`**
The assignment bridge table. When HQ assigns item X to outlet Y, a row is created here. `price_override` allows a different price per outlet (e.g. airport surcharge); `NULL` means use `base_price`. `is_available` lets the outlet toggle availability without touching HQ's catalogue.

**`inventory`**
One row per (outlet, item) pair. `quantity` has a `CHECK >= 0` constraint at the database level as a last line of defence — stock deduction in the service layer also validates before writing, but the constraint ensures nothing can ever go negative regardless of how the database is accessed.

**`sales`** + **`sale_items`**
A sale belongs to one outlet and has 1..N line items. `subtotal` on `sale_items` is a generated column (`quantity * unit_price`) so it's always mathematically correct and never needs a separate update. `receipt_number` is unique within each outlet but not globally.

**`receipt_counters`**
One row per outlet, holding the last sequence number used. Receipt numbers are generated by atomically incrementing this counter inside the same transaction as the sale, guaranteeing no gaps or duplicates even under concurrent requests.

### Key constraints

| Constraint | Table | Why |
|---|---|---|
| `UNIQUE(outlet_id, menu_item_id)` | `outlet_menu_items` | One assignment per item per outlet |
| `UNIQUE(outlet_id, menu_item_id)` | `inventory` | One stock row per item per outlet |
| `UNIQUE(outlet_id, receipt_number)` | `sales` | Sequential receipts unique per outlet |
| `CHECK (quantity >= 0)` | `inventory` | DB-enforced non-negative stock |
| `CHECK (quantity > 0)` | `sale_items` | No zero-quantity line items |
| `ON DELETE CASCADE` | `outlet_menu_items`, `inventory` | Cleaning up when outlet/item is deleted |
| `ON DELETE RESTRICT` | `sales.outlet_id` | Prevents deleting an outlet with sales history |

---

## Architecture

### Backend layer structure

```
HTTP Request
    │
    ▼
Routes          — maps paths to controller functions, runs validation middleware
    │
    ▼
Controllers     — reads from req, calls one service method, writes res
    │
    ▼
Services        — all business logic, transaction coordination, error shaping
    │
    ▼
Repositories    — SQL only; no logic, no decisions
    │
    ▼
PostgreSQL
```

The rule is strictly one-directional: no layer ever imports from one above it. Repositories contain zero business logic. Controllers contain zero SQL. Services are the only layer that open `BEGIN/COMMIT` blocks.

### Frontend data layer

All server state goes through **TanStack Query**. Query keys are centralised in `src/hooks/queries.ts`. Each mutation declares which keys to invalidate on success, so the UI stays consistent automatically — after processing a sale, inventory counts, report totals, and top-item lists all refresh without any manual coordination.

### Concurrency design on sale creation

A sale involves three writes that must succeed or fail together:

1. **Receipt number** — generated with `INSERT ... ON CONFLICT DO UPDATE` on `receipt_counters`. Atomic, no race window, no gaps.
2. **Stock deduction** — `UPDATE inventory SET quantity = quantity - $qty WHERE outlet_id = $outlet AND menu_item_id = $item AND quantity >= $qty`. This single statement both checks and deducts. If `quantity < qty`, zero rows are updated and the service raises a 422 before committing.
3. **Sale record** — written after both above succeed.

All three happen inside one `BEGIN/COMMIT`. If anything fails, everything rolls back. Sale items are locked in ascending `menu_item_id` order to prevent deadlocks when two concurrent transactions touch the same items in different orders.

### Project structure

```
fnb-hq/
├── backend/
│   └── src/
│       ├── config/          database pool
│       ├── types/           shared TypeScript interfaces
│       ├── migrations/      SQL schema files + runner
│       ├── seeds/           not used directly — entrypoint.ts handles seeding
│       ├── repositories/    SQL queries, one file per domain
│       ├── services/        business logic, one file per domain
│       ├── controllers/     HTTP handlers, one file per domain
│       ├── middlewares/     validation, error handler
│       ├── routes/          Express router
│       ├── server.ts        Express setup
│       └── entrypoint.ts    migrate → seed → start (Docker entry point)
├── frontend/
│   └── src/
│       ├── types/           TypeScript interfaces matching backend
│       ├── services/        axios client, all API calls
│       ├── hooks/           TanStack Query hooks (queries.ts)
│       ├── components/
│       │   ├── ui/          Button, Input, Modal, Table, Badge, etc.
│       │   ├── layout/      Sidebar, PageHeader
│       │   ├── menu/        MenuItemCard, CategoryFilter
│       │   └── sales/       CartPanel, ReceiptView
│       └── pages/
│           ├── hq/          Dashboard, Outlets, MasterMenu, Assignments, Reports
│           └── outlet/      Overview, Menu, Inventory, Sales, NewSale
├── docs/
│   ├── ARCHITECTURE.md      ERD (ASCII), scaling plan, microservices, offline POS
│   ├── ERD.md               Mermaid ERD diagram
│   └── DEPLOYMENT.md        Railway, Render, VPS deployment steps
├── docker-compose.yml
└── README.md
```

---

## Scaling Strategy

The current implementation handles a single company's load comfortably. Below is how the system evolves to support **10 outlets and 100,000 transactions per month**.

### Database scaling

**Read replica** — the first step. All `/reports/*` endpoints point to the replica; all writes go to the primary. This removes the largest bottleneck (analytics scans blocking POS writes) without touching application code.

**Table partitioning** — partition `sales` and `sale_items` by `created_at` (monthly range partitions). Queries against the current period scan one partition instead of the entire table. At 100k rows/month this matters for the aggregation queries that drive the dashboard.

**Materialised snapshots** — a scheduled job (pg_cron) writes daily revenue aggregates into a `report_snapshots` table. The dashboard reads from snapshots for anything older than today, and only scans the live `sales` table for the current day's data. This keeps report load times flat regardless of how much historical data accumulates.

**Connection pooling** — introduce PgBouncer in transaction mode between the application and PostgreSQL. At 10 outlets with concurrent POS requests, raw `pg.Pool` per Node process starts wasting connections. PgBouncer multiplexes many short application connections onto fewer real DB connections.
