# Architecture Research

**Domain:** End-to-End Palm Oil Empty Fruit Bunch (Jangkos) Circular Economy Manufacturing & Business Management Information System (SIM) on Vercel Serverless Next.js + Cloud PostgreSQL  
**Project:** PT SERAYA JANGKOS — SIM Produksi & Bisnis  
**Researched:** 2026-12-07  
**Confidence:** MEDIUM (Official Next.js App Router DAL/Edge `jose` and Prisma Serverless pooling/`$transaction` patterns verified via current official documentation; domain-specific weighbridge/IPO orchestration synthesized for greenfield build)

---

## Standard Architecture

### System Overview

PT SERAYA JANGKOS is structured as a **Single-Repository Modular Monolith** deployed on **Vercel (Serverless + Edge)** backed by **Cloud PostgreSQL (Supabase / Neon)**. It unifies three distinct access zones behind a shared **Data Access Layer (DAL)** and **Atomic Prisma Service Layer**:

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                         CLIENT & EXTERNAL CALLERS                            │
├───────────────────┬──────────────────────┬───────────────────┬───────────────┤
│ Public Visitor    │ Supplier Mitra       │ Internal Staff    │ Weighbridge   │
│ (Corporate Web)   │ (DO Portal)          │ (6 SIM Roles)     │ Device/Bridge │
└─────────┬─────────┴──────────┬───────────┴─────────┬─────────┴───────┬───────┘
          │                    │                     │                 │
          ▼                    ▼                     ▼                 │
┌──────────────────────────────────────────────────────────────┐       │
│              NEXT.JS EDGE MIDDLEWARE (middleware.ts)         │       │
│  • Optimistic JWT verification via `jose` (Web Crypto API)   │       │
│  • HTTP-only Cookie (`seraya_session`) extraction            │       │
│  • Role-prefix routing gate (/supplier/*, /dashboard/*)      │       │
│  • Bypassed for public routes & /api/weighbridge/ingest      │       │
└─────────┬────────────────────┬─────────────────────┬─────────┘       │
          │                    │                     │                 │
          ▼                    ▼                     ▼                 ▼
┌───────────────────┐ ┌────────────────────┐ ┌─────────────────┐ ┌─────────────┐
│ Public RSC & API  │ │ Supplier Portal    │ │ Internal SIM    │ │ API Route   │
│ /                 │ │ /supplier/*        │ │ /dashboard/*    │ │ /api/       │
│ /login            │ │ Server Actions     │ │ Server Actions  │ │ weighbridge │
│ /api/auth/*       │ │                    │ │ & Route Handlers│ │ /ingest     │
└─────────┬─────────┘ └──────────┬─────────┘ └────────┬────────┘ └──────┬──────┘
          │                      │                    │                 │
          └──────────────────────┴──────────┬─────────┴─────────────────┘
                                            ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                 SERVER-ONLY DATA ACCESS & DOMAIN LAYER (`src/lib/`)          │
│  • `dal.ts` (`import 'server-only'`): Session re-verification, `requireRole` │
│  • `weighbridge-auth.ts`: Dual-auth (Timing-safe API Key OR Internal Session)│
│  • `services/*.ts`: Zod validation + Atomic `prisma.$transaction` workflows  │
│  • `prisma.ts`: Global singleton `PrismaClient` using Pooled `DATABASE_URL`  │
└───────────────────────────────────────┬──────────────────────────────────────┘
                                        │
                                        ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                 CLOUD POSTGRESQL (Supabase Supavisor / Neon)                 │
│  • Runtime traffic → `DATABASE_URL` (PgBouncer pooled, port 6543 / -pooler)  │
│  • Migrations CLI  → `DIRECT_URL` (Direct TCP, port 5432)                    │
│  • Enforce invariants: NOT NULL FKs, UNIQUE weighbridge ticket/log 1:1       │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| **Edge Middleware (`src/middleware.ts`)** | Fast, stateless perimeter gate for page navigation; redirects unauthenticated users to `/login` and rejects mismatched role prefixes | Next.js Edge Runtime + `jose` `jwtVerify()` reading `seraya_session` HTTP-only cookie |
| **Data Access Layer (`src/lib/dal.ts`)** | Authoritative server-side auth & RBAC guard; returns sanitized DTOs; enforces resource ownership (e.g., Supplier A cannot see Supplier B's DOs) | `'server-only'` module using React `cache()`, `cookies()`, `jose` verification, and Prisma user-status lookup |
| **Domain Service Layer (`src/lib/services/*.ts`)** | Owns all business calculations (`net_weight_kg`, `shrinkage_pct`, `yield_pct`, HPP, invoice totals) and atomic multi-table mutations | Pure TypeScript functions wrapped in `prisma.$transaction` with Zod input schemas |
| **Weighbridge Ingest Route (`src/app/api/weighbridge/ingest/route.ts`)** | Single entry point for raw material weights; authenticates hardware/bridge via API Key OR internal simulator session | Node.js Route Handler (`runtime = 'nodejs'`) with `crypto.timingSafeEqual` + transactional service call |
| **Corporate Public Zone (`src/app/(public)/*`)** | Wilmar-inspired corporate profile, circular economy narrative, filterable Phase 1/2 product catalog, integrated login with demo fill | React Server Components + local SVG/static assets + client login form calling `/api/auth/login` |
| **Supplier Portal (`src/app/(supplier)/supplier/*`)** | External partner workspace: submit DO, view approval/schedule, request reschedule, inspect verified weighbridge receipts | Protected RSC + Server Actions scoped strictly by `session.supplierId` |
| **Internal SIM Workspace (`src/app/(dashboard)/dashboard/*`)** | Role-partitioned operational cockpit for 6 internal roles (DO scheduling, Weighbridge Simulator, Production IPO, Inventory, Sales Orders, Expenses, Executive KPIs) | Protected RSC layout + Role-guarded sub-routes + Recharts KPI visualizations |

---

## Recommended Project Structure

```
c:/SIM Seraya/
├── prisma/
│   ├── schema.prisma               # PostgreSQL datasource (url + directUrl), enums, models
│   ├── migrations/                 # Versioned SQL migrations (deployed via DIRECT_URL)
│   └── seed.ts                     # Idempotent seed (7 role accounts, 4 products, sample DO/logs/batches/orders)
├── public/
│   └── images/                     # Local corporate SVGs/assets (zero external brittle image URLs)
├── src/
│   ├── middleware.ts               # Edge RBAC perimeter (jose JWT verify + role prefix matcher)
│   ├── app/
│   │   ├── layout.tsx              # Root layout (Plus Jakarta Sans + Inter fonts, Tailwind globals)
│   │   ├── (public)/               # Public route group (no sidebar)
│   │   │   ├── page.tsx            # Wilmar-style corporate portal + catalog + integrated login
│   │   │   └── unauthorized/page.tsx
│   │   ├── (supplier)/             # Supplier portal route group
│   │   │   └── supplier/
│   │   │       ├── layout.tsx      # Supplier shell + server-side requireRole(['SUPPLIER'])
│   │   │       ├── page.tsx        # Supplier dashboard: active DOs & weighbridge receipts
│   │   │       └── do/page.tsx     # Create DO & reschedule requests
│   │   ├── (dashboard)/            # Internal SIM workspace route group
│   │   │   └── dashboard/
│   │   │       ├── layout.tsx      # Internal sidebar filtered by role + server-side auth check
│   │   │       ├── page.tsx        # Role-aware landing / Executive KPIs (Direktur)
│   │   │       ├── jadwal-do/      # DO approval & arrival slot scheduling
│   │   │       ├── timbangan/      # Weighbridge monitor & simulator UI (calls /api/weighbridge/ingest)
│   │   │       ├── produksi/       # ProductionBatches (IPO), shrinkage/yield/HPP, QC checklist
│   │   │       ├── gudang/         # InventoryBalances & InventoryMovements audit ledger
│   │   │       ├── penjualan/      # B2B/B2C Orders & payment status (COD, NET_14, NET_30)
│   │       ├── biaya/          # OperationalExpenses (incl. K3/APD & KPI incentives)
│   │       └── mitra/          # Master Data: Suppliers & Customers
│   │   └── api/
│   │       ├── health/route.ts     # DB connectivity check for Vercel monitoring
│   │       ├── auth/
│   │       │   ├── login/route.ts  # Verify bcryptjs hash, sign jose JWT, set HTTP-only cookie
│   │       │   ├── logout/route.ts # Clear seraya_session cookie
│   │       │   └── me/route.ts     # Return sanitized session DTO
│   │       └── weighbridge/
│   │           └── ingest/route.ts # Dual-auth (API Key OR Internal Session) weight capture
│   ├── components/
│   │   ├── ui/                     # Base corporate UI primitives (cards, badges, tables with tabular-nums)
│   │   ├── corporate/              # Public Wilmar-style sections (Navbar, Hero, ValueChain, Catalog, LoginCard)
│   │   ├── charts/                 # Recharts wrappers (Input vs Output, HPP trend, Stock levels)
│   │   └── workspace/              # Sidebar, KPI cards, role-gated action toolbars
│   └── lib/
│       ├── prisma.ts               # Global singleton PrismaClient
│       ├── auth.ts                 # Edge-safe jose sign/verify helpers & cookie constants
│       ├── rbac.ts                 # Canonical Route-to-Role and Capability matrix (shared Edge + Node)
│       ├── dal.ts                  # 'server-only' session & ownership guards (requireUser, requireRole)
│       ├── format.ts               # Indonesian locale helpers: formatIDR(), formatKg(), tabular-nums
│       ├── validators/             # Zod schemas (do, weighbridge, production, order, expense, partner)
│       └── services/               # Transactional business logic (Prisma $transaction)
│           ├── weighbridge.service.ts
│           ├── production.service.ts
│           ├── order.service.ts
│           ├── inventory.service.ts
│           └── dashboard.service.ts
├── .env.example
├── package.json                    # Includes "postinstall": "prisma generate"
└── next.config.ts
```

### Structure Rationale

- **Route Groups (`(public)`, `(supplier)`, `(dashboard)`):** Cleanly separates three distinct UI shells (corporate editorial layout vs. supplier self-service shell vs. internal operational sidebar) without polluting URLs.
- **`src/lib/rbac.ts` separated from `src/lib/dal.ts`:** Edge `middleware.ts` can import pure role-mapping constants from `rbac.ts` without pulling in `prisma` or Node-only APIs, while `dal.ts` (`import 'server-only'`) enforces DB-backed authorization in Server Components, Server Actions, and Route Handlers.
- **`src/lib/services/` isolation:** Both Server Actions (for UI form submissions) and Route Handlers (for REST/hardware endpoints like `/api/weighbridge/ingest`) call the exact same transactional service functions, preventing duplicated business logic or validation drift.

---

## Route & RBAC Boundary Matrix

### 7-Role RBAC Matrix (`UserRole`)

| Route / Capability | `DIREKTUR` | `KEPALA_PRODUKSI` | `PETUGAS_PRODUKSI` | `PETUGAS_GUDANG` | `PEMASARAN` | `ADMIN_KEUANGAN` | `SUPPLIER` |
|--------------------|:----------:|:-----------------:|:------------------:|:----------------:|:-----------:|:----------------:|:----------:|
| `/` (Public Portal & Login) | Public | Public | Public | Public | Public | Public | Public |
| `/supplier/*` (Submit DO, Reschedule, Receipts) | — | — | — | — | — | — | **Own Only** |
| `/dashboard` (Executive KPIs & Overview) | **Full** | Ops View | Ops View | Warehouse View | Sales View | Finance View | Redirect `/supplier` |
| `/dashboard/jadwal-do` (Approve/Schedule DO) | Read | **Write** | Read | **Write** | Read | Read | — |
| `/dashboard/timbangan` (Weighbridge Simulator/Monitor) | Read | **Simulate** | **Simulate** | **Simulate** | Read | Read | — |
| `/dashboard/produksi` (IPO Batches & QC) | Read | **Write + QC** | **Write** | Read | — | Read | — |
| `/dashboard/gudang` (Stock & Movements) | Read | Read | Read | **Write (Adj)** | Read | Read | — |
| `/dashboard/penjualan` (Orders & Payment Status) | Read | — | — | **Fulfill** | **Write** | **Pay Status** | — |
| `/dashboard/biaya` (Operational Expenses) | **Approve/Read** | Write (Prod) | — | — | Write (Mkt) | **Full Write** | — |
| `/dashboard/mitra` (Suppliers & Customers) | **Full** | Write (Supp) | — | Read | Write (Cust) | Read | — |

### Route Handlers vs. Server Actions Boundary

| Surface | Mechanism | Rationale |
|---------|-----------|-----------|
| **Hardware / External Integration** (`/api/weighbridge/ingest`) | **Route Handler (`route.ts`)** | Must accept machine-to-machine `POST` JSON requests with custom `x-api-key` / `Bearer` header, return deterministic HTTP status codes (`201`, `401`, `409`, `422`), and bypass browser-only CSRF Origin checks required by Server Actions. |
| **Auth Cookie Lifecycle** (`/api/auth/login`, `/api/auth/logout`) | **Route Handler (`route.ts`)** | Explicit HTTP cookie setting/clearing and clean REST contract for the integrated login form and one-click demo fill. |
| **Internal & Supplier CRUD / Workflows** (`/dashboard/*`, `/supplier/*`) | **Server Actions (`actions.ts`)** | Colocated with Next.js App Router pages, automatic CSRF Origin protection, progressive form handling, and seamless `revalidatePath()` cache invalidation after `$transaction` commits. |

---

## Prisma Schema Relations & Integrity Design

### Entity Relationship Diagram

```
User (role: UserRole, supplierId?: FK)
  │
  ├──(optional 1:1/N:1)──▶ Supplier (quotaKgMonth, pricePerKg, transportFee, distanceKm)
  │                           │
  │                           ▼ (1:N)
  │                       DeliveryOrder (doNumber, scheduledAt, estimatedKg, status)
  │                           │
  │                           ▼ (1:1 or 1:N partial trips — recommended 1:1 per DO or 1:N Ticket)
  │                       WeighbridgeLog (ticketNo @unique, grossKg, tareKg, netKg, sourceType, rawPayload)
  │                           │
  │                           ▼ (1:1 MANDATORY FK — weighbridgeLogId @unique)
  │                       RawMaterialInput (weightKg, unitPriceIdr, totalCostIdr, receivedAt)
  │                           │
  │                           └───▶ InventoryMovement (type: IN, itemKind: RAW_MATERIAL)
  │
  ├──(createdBy)────────▶ ProductionBatch (batchCode @unique, inputKg, outputKg,
  │                                        shrinkagePct, yieldPct, hppTotalIdr, hppPerKgIdr,
  │                                        qcMoistureOk, qcParticleOk, status)
  │                           │
  │                           ├───▶ InventoryMovement (type: OUT, itemKind: RAW_MATERIAL)
  │                           └───▶ InventoryMovement (type: IN,  itemKind: FINISHED_GOOD, productId)
  │
  ├──(recordedBy)───────▶ OperationalExpense (category: PRODUCTION|LOGISTICS|K3_APD|KPI_INCENTIVE|ADMIN, amountIdr)
  │
  └──(createdBy)────────▶ Order (orderNumber @unique, customerId, paymentTerm: COD|NET_14|NET_30, paymentStatus, totalIdr)
                              │
                              ├──▶ Customer (segment: B2B|B2C, defaultTerm)
                              └──▶ OrderItem (productId, qtyKg, unitPriceIdr, subtotalIdr)
                                      │
                                      └───▶ InventoryMovement (type: OUT, itemKind: FINISHED_GOOD, productId)

InventoryBalance (singleton row for RAW_MATERIAL_JANGKOS + 1 row per Product)
  ▲ Updated atomically inside every $transaction that writes an InventoryMovement
```

### Critical Schema Invariants

1. **Enforcing Zero Manual Weight Entry at DB Layer:**
   - `RawMaterialInput` **must** carry `weighbridgeLogId String @unique` (non-nullable foreign key to `WeighbridgeLog`).
   - There is **no** nullable `weighbridgeLogId`, **no** UI form, and **no** API endpoint that creates `RawMaterialInput` independently. Every gram of raw material entering inventory originates from `WeighbridgeService.ingest()`.
2. **Audit Ledger + Materialized Balance (`InventoryMovement` + `InventoryBalance`):**
   - `InventoryMovement` is an **append-only** ledger (`movementType`: `IN | OUT | ADJUSTMENT`, `itemKind`: `RAW_MATERIAL | FINISHED_GOOD`, `productId?`, `quantityKg`, `referenceType`, `referenceId`, `balanceAfterKg`).
   - `InventoryBalance` stores the live `currentStockKg` (1 row where `itemKind = RAW_MATERIAL` and `productId = null`, plus 1 row per `Product`). Both tables are updated atomically in the same `$transaction` so dashboard KPIs read in $O(1)$ without summing thousands of movement rows, while auditors retain a complete ledger.
3. **Cloud PostgreSQL Pooling Configuration:**
   ```prisma
   datasource db {
     provider  = "postgresql"
     url       = env("DATABASE_URL") // Pooled (Supavisor :6543?pgbouncer=true or Neon -pooler)
     directUrl = env("DIRECT_URL")   // Direct TCP (:5432) for `prisma migrate deploy`
   }
   ```
   Use `Decimal` (or integer Rupiah `BigInt`/`Int` + `Decimal(12, 2)` for `kg` and percentages) rather than IEEE-754 `Float` to prevent rounding drift in IDR financial totals and HPP calculations.

---

## Architectural Patterns

### Pattern 1: Defense-in-Depth Auth (Edge `jose` + Server-Only `DAL`)

**What:** Edge `middleware.ts` performs fast optimistic JWT signature & role-prefix gating using `jose`, while every Server Component, Server Action, and Route Handler independently calls `src/lib/dal.ts` (`import 'server-only'`) to re-verify the token, check user active status, and enforce resource ownership.  
**When to use:** Always in Next.js App Router, because Edge Middleware cannot run Prisma cleanly without connection/bundle overhead, and Server Actions / Route Handlers are directly callable endpoints outside page layout rendering.  
**Trade-offs:** Adds one lightweight cached session lookup per request lifecycle (deduplicated via React `cache()`), in exchange for zero bypass risk.

```typescript
// src/lib/dal.ts
import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { jwtVerify } from 'jose'
import { prisma } from '@/lib/prisma'
import { UserRole } from '@prisma/client'

export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get('seraya_session')?.value
  if (!token) return null

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET!)
    const { payload } = await jwtVerify(token, secret)
    const user = await prisma.user.findUnique({
      where: { id: String(payload.sub), isActive: true },
      select: { id: true, email: true, name: true, role: true, supplierId: true },
    })
    return user
  } catch {
    return null
  }
})

export async function requireRole(allowedRoles: UserRole[]) {
  const user = await getCurrentUser()
  if (!user) throw new Error('UNAUTHORIZED')
  if (!allowedRoles.includes(user.role)) throw new Error('FORBIDDEN')
  return user
}
```

### Pattern 2: Dual-Authentication Guard for `POST /api/weighbridge/ingest`

**What:** A single ingest endpoint accepts either (A) a physical weighbridge device/local serial-to-HTTP bridge authenticating with `x-weighbridge-key` (or `Authorization: Bearer`) checked via `crypto.timingSafeEqual`, **or** (B) an authenticated internal operator session running the web Weighbridge Simulator.  
**When to use:** Required to support real hardware bridges and in-browser Vercel-hosted simulator testing without weakening production boundaries.  
**Trade-offs:** Keeps one canonical ingest pipeline while clearly tagging `sourceType: 'DEVICE' | 'SIMULATOR'` and `operatorId` in `WeighbridgeLog` for audit transparency.

```typescript
// src/lib/weighbridge-auth.ts
import 'server-only'
import crypto from 'node:crypto'
import { NextRequest } from 'next/server'
import { getCurrentUser } from '@/lib/dal'
import { UserRole } from '@prisma/client'

const SIMULATOR_ROLES: UserRole[] = [
  'DIREKTUR',
  'KEPALA_PRODUKSI',
  'PETUGAS_PRODUKSI',
  'PETUGAS_GUDANG',
]

export type WeighbridgeCaller =
  | { mode: 'DEVICE'; operatorId: null }
  | { mode: 'SIMULATOR'; operatorId: string }

export async function authenticateWeighbridge(
  req: NextRequest
): Promise<WeighbridgeCaller | null> {
  const rawKey =
    req.headers.get('x-weighbridge-key') ??
    req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')

  const expectedKey = process.env.WEIGHBRIDGE_API_KEY
  if (rawKey && expectedKey) {
    const a = Buffer.from(rawKey)
    const b = Buffer.from(expectedKey)
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return { mode: 'DEVICE', operatorId: null }
    }
    return null // Invalid API key must fail closed immediately
  }

  // Fallback: authenticated internal session for Web Simulator
  const user = await getCurrentUser()
  if (user && SIMULATOR_ROLES.includes(user.role)) {
    return { mode: 'SIMULATOR', operatorId: user.id }
  }
  return null
}
```

### Pattern 3: Serializable Interactive `$transaction` with Retry & Lock Ordering

**What:** Critical multi-table inventory, production, and order workflows run inside `prisma.$transaction(..., { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })` with automatic retry on PostgreSQL serialization conflicts (`P2034` / `40001`) and sorted lock ordering by `productId`.  
**When to use:** Any operation checking stock availability before decrementing (`ProductionBatch` raw material consumption, `Order` finished goods fulfillment) or preventing duplicate weighbridge ticket ingestion.  
**Trade-offs:** Slightly higher retry probability under heavy concurrent writes (negligible for single-plant SIM traffic), eliminating negative-stock race conditions and HPP anomalies.

---

## Data Flow

### Flow 1: Weighbridge Ingest → Raw Material Input → Inventory (Zero Manual Weight Entry)

```
[Hardware Bridge (API Key)] OR [Web Simulator (Internal Session)]
        │
        ▼ POST /api/weighbridge/ingest  { doId, ticketNo, grossWeightKg, tareWeightKg, vehiclePlate }
[authenticateWeighbridge(req)] ──(fail)──▶ 401 Unauthorized
        │ (DEVICE | SIMULATOR)
        ▼
[Zod Validation: grossWeightKg > tareWeightKg > 0] ──(fail)──▶ 422 Unprocessable Entity
        │
        ▼ Server computes: netWeightKg = grossWeightKg - tareWeightKg
┌──────────────────── prisma.$transaction (Serializable) ────────────────────┐
│ 1. Lookup DeliveryOrder + Supplier (must be APPROVED or SCHEDULED)         │
│ 2. Check ticketNo uniqueness (idempotency guard → 409 Conflict if exists)  │
│ 3. Insert WeighbridgeLog (grossKg, tareKg, netKg, sourceType, operatorId) │
│ 4. Compute cost = netWeightKg * supplier.pricePerKg + transportFee         │
│ 5. Insert RawMaterialInput (weighbridgeLogId = log.id, weightKg = netKg)   │
│ 6. Upsert/Update InventoryBalance(RAW_MATERIAL) += netWeightKg             │
│ 7. Insert InventoryMovement (IN, RAW_MATERIAL, ref: WEIGHBRIDGE_IN)        │
│ 8. Update DeliveryOrder.status = 'COMPLETED'                               │
└────────────────────────────────────────────────────────────────────────────┘
        │
        ▼
   201 Created { log, rawMaterialInput, movement }
```

### Flow 2: Production Batch (IPO — Input, Process, Output, QC, HPP)

```
[KEPALA_PRODUKSI / PETUGAS_PRODUKSI] ──▶ Server Action: createProductionBatch / completeProductionBatch
        │
        ▼ Zod Validate (productId, inputRawKg, outputProductKg, directCostIdr, qcMoistureOk, qcParticleOk)
┌──────────────────── prisma.$transaction (Serializable) ────────────────────┐
│ 1. Read InventoryBalance(RAW_MATERIAL): assert currentStockKg >= inputKg   │
│ 2. Decrement InventoryBalance(RAW_MATERIAL) -= inputKg                     │
│ 3. Insert InventoryMovement (OUT, RAW_MATERIAL, ref: PRODUCTION_IN)        │
│ 4. Server calculations:                                                    │
│    • shrinkagePct = ((inputKg - outputKg) / inputKg) * 100                 │
│    • yieldPct     = (outputKg / inputKg) * 100                             │
│    • rawCostIdr   = inputKg * weightedAvgRawMaterialPricePerKg             │
│    • hppTotalIdr  = rawCostIdr + directCostIdr                             │
│    • hppPerKgIdr  = hppTotalIdr / outputKg                                 │
│ 5. Insert/Update ProductionBatch (status: COMPLETED if QC passed else HOLD)│
│ 6. If QC Passed (qcMoistureOk && qcParticleOk):                            │
│    • Increment InventoryBalance(FINISHED_GOOD, productId) += outputKg      │
│    • Insert InventoryMovement (IN, FINISHED_GOOD, ref: PRODUCTION_OUT)     │
└────────────────────────────────────────────────────────────────────────────┘
```

### Flow 3: B2B/B2C Sales Order & Stock Deduction

```
[PEMASARAN] ──▶ Server Action: createSalesOrder({ customerId, paymentTerm, items[] })
        │
        ▼ Sort items[] by productId ascending (deadlock prevention)
┌──────────────────── prisma.$transaction (Serializable) ────────────────────┐
│ 1. Verify Customer exists; fetch authoritative Product.basePricePerKg      │
│ 2. For each sorted item:                                                   │
│    • Assert InventoryBalance(FINISHED_GOOD, productId) >= item.qtyKg       │
│    • Decrement InventoryBalance -= item.qtyKg                              │
│    • Calculate line subtotalIdr = item.qtyKg * authoritativePrice          │
│ 3. Insert Order (paymentTerm: COD|NET_14|NET_30, paymentStatus: UNPAID)    │
│    + OrderItems                                                            │
│ 4. Insert InventoryMovement (OUT, FINISHED_GOOD, ref: SALES_ORDER) / item  │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| **0–1k users (PT SERAYA JANGKOS current target)** | Single Next.js App Router monolith on Vercel Free Tier + Supabase/Neon Free Tier (`DATABASE_URL` pooled + `DIRECT_URL` direct). Materialized `InventoryBalance` keeps KPI reads instant. Zero extra queues or microservices needed. |
| **1k–100k users / Multi-Plant** | Partition `InventoryBalance` and `WeighbridgeLog` by `plantId`/`warehouseId`; move dashboard KPI aggregations to Postgres materialized views or short-TTL Next.js `unstable_cache` / `revalidateTag`; add rate limiting (Upstash Redis) on `/api/auth/login` and `/api/weighbridge/ingest`. |
| **100k+ / High-Frequency IoT** | Decouple physical weighbridge ingestion behind a dedicated edge queue before batch-inserting to Postgres; split analytical reporting to a read replica. |

### Scaling Priorities

1. **First bottleneck (Serverless Cold Connections):** Exhausting PostgreSQL connection limits during concurrent Vercel function bursts. **Fix from Day 1:** Use `DATABASE_URL` via PgBouncer/Supavisor (`?pgbouncer=true` on Supabase) + global `PrismaClient` singleton in `src/lib/prisma.ts`.
2. **Second bottleneck (Ledger Aggregation):** Summing `InventoryMovement` and `OperationalExpense` rows on every Executive Dashboard load. **Fix from Day 1:** Maintain atomic `InventoryBalance` rows and use indexed `createdAt` / `expenseDate` queries in `dashboard.service.ts`.

---

## Anti-Patterns

### Anti-Pattern 1: Manual Admin Weight Input Form or Nullable `weighbridgeLogId`
**What people do:** Allow admins to type "Berat Masuk (kg)" directly into a Raw Material CRUD form or make `WeighbridgeLog` optional on `RawMaterialInput`.  
**Why it's wrong:** Violates PT SERAYA JANGKOS's core traceability invariant, enabling unverified or backdated weight tampering that breaks supplier settlement and shrinkage/yield accuracy.  
**Do this instead:** Enforce `weighbridgeLogId @unique` as a non-nullable FK on `RawMaterialInput` in `schema.prisma`, and route both physical bridge payloads and web simulator tests through `POST /api/weighbridge/ingest`.

### Anti-Pattern 2: Relying Only on `middleware.ts` for RBAC
**What people do:** Check JWT role in Edge Middleware and omit auth/role checks inside Server Actions and Route Handlers.  
**Why it's wrong:** Next.js Server Actions and `/api/*` endpoints can be invoked directly via HTTP `POST` requests, and Edge Middleware does not verify whether a user account was deactivated in PostgreSQL.  
**Do this instead:** Keep `middleware.ts` as an optimistic UX/edge filter, and require every Server Component, Server Action, and Route Handler to invoke `requireRole()` from `src/lib/dal.ts` (`'server-only'`).

### Anti-Pattern 3: Using `jsonwebtoken` or `node:crypto` in Edge Middleware
**What people do:** Import `jsonwebtoken` in `middleware.ts`, causing Vercel Edge build/runtime crashes (`Module not found: crypto`).  
**Why it's wrong:** Next.js Edge Middleware runs on the Web Standards runtime, not Node.js.  
**Do this instead:** Use `jose` (`SignJWT`, `jwtVerify`) with `TextEncoder` everywhere JWTs are signed or verified, and restrict `node:crypto` (`timingSafeEqual`) and `bcryptjs` to Node-runtime Route Handlers/Services (`export const runtime = 'nodejs'`).

### Anti-Pattern 4: Trusting Client-Calculated HPP, Net Weight, or Order Totals
**What people do:** Compute `netWeightKg`, `shrinkagePct`, `hppPerKg`, or `order.totalIdr` in React client state and persist the submitted numbers directly.  
**Why it's wrong:** Vulnerable to payload tampering and floating-point discrepancies.  
**Do this instead:** Accept only raw inputs (`grossWeightKg`, `tareWeightKg`, `productId`, `qtyKg`) validated by Zod, and compute all derived metrics server-side inside the Prisma `$transaction`.

---

## Build Order Implications (Roadmap Guidance)

Because each domain workflow strictly depends on upstream invariants, the implementation phases should follow this dependency order:

1. **Phase 1 — Foundation, Cloud PostgreSQL Schema & Seed:**
   - Configure Next.js App Router, Tailwind, fonts (`Plus Jakarta Sans` + `Inter`), `prisma/schema.prisma` (`DATABASE_URL` + `DIRECT_URL`), `postinstall: prisma generate`, `.env.example`, and `prisma/seed.ts` (7 role accounts, 4 products, initial stock/balances, sample partners).
2. **Phase 2 — Auth, Edge Middleware, DAL RBAC & Corporate Public Portal:**
   - Implement `jose` JWT HTTP-only cookies, `src/middleware.ts`, `src/lib/rbac.ts`, `src/lib/dal.ts`, `/api/auth/*`, and the Wilmar-inspired public portal (`/`) with integrated login + one-click demo fill.
3. **Phase 3 — Master Data (`Suppliers`, `Customers`) & Supplier DO Portal:**
   - Build `/dashboard/mitra` (CRUD for Suppliers & Customers with quotas/terms) and `/supplier/*` (DO submission, reschedule, status tracking) plus `/dashboard/jadwal-do` (internal approval & arrival scheduling).
4. **Phase 4 — Weighbridge Ingest (`POST /api/weighbridge/ingest`) & Raw Material Ledger:**
   - Implement `weighbridge-auth.ts` (API Key + Simulator Session), atomic `weighbridge.service.ts` (`WeighbridgeLog` → `RawMaterialInput` → `InventoryMovement` + `InventoryBalance`), and `/dashboard/timbangan` simulator/monitor UI.
5. **Phase 5 — Production (IPO) & Warehouse Inventory:**
   - Implement `production.service.ts` (raw material deduction, `shrinkagePct`, `yieldPct`, HPP, QC gates, finished good credit) and `/dashboard/produksi` + `/dashboard/gudang`.
6. **Phase 6 — B2B/B2C Sales Orders & Operational Expenses:**
   - Implement `order.service.ts` (deadlock-safe stock deduction, `COD`/`NET_14`/`NET_30`, `paymentStatus`) + `OperationalExpenses` (including K3/APD & KPI incentives) at `/dashboard/penjualan` and `/dashboard/biaya`.
7. **Phase 7 — Executive Dashboard, Recharts Analytics & Vercel Deployment Verification:**
   - Build role-aware KPI cockpit (`/dashboard` with Input vs Output, shrinkage, stock, cashflow/expense charts), verify `npm run build` + Vercel/PostgreSQL deploy checklist, and finalize `README.md`.

---

## Sources

- Next.js Official Documentation — Authentication & Data Access Layer (DAL) / Server Actions Security: https://nextjs.org/docs/app/guides/authentication
- Next.js Official Documentation — Route Handlers & Edge Middleware (`jose`): https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- Prisma Official Documentation — Connection Management & Serverless Poolers (`DATABASE_URL` + `DIRECT_URL`): https://www.prisma.io/docs/orm/prisma-client/setup-and-configuration/databases-connections
- Prisma Official Documentation — Transactions & Isolation Levels (`Serializable`, `P2034`): https://www.prisma.io/docs/orm/prisma-client/queries/transactions
- PostgreSQL Official Documentation — Transaction Isolation (`Serializable` SSI): https://www.postgresql.org/docs/current/transaction-iso.html

---
*Architecture research for: PT SERAYA JANGKOS — SIM Produksi & Bisnis*  
*Researched: 2026-12-07*
