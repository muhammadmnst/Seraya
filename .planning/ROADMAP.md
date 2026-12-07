# Roadmap: PT SERAYA JANGKOS — SIM Produksi & Bisnis

**Project:** PT SERAYA JANGKOS — SIM Produksi & Bisnis
**Architecture:** Next.js 15 App Router + Prisma 6 + Cloud PostgreSQL (Neon/Supabase) + Vercel Free Tier

## Phases

### Phase 1: Foundation, Cloud PostgreSQL Schema & Seed
**Goal:** Establish the Next.js 15 + Tailwind v4 project with Wilmar-inspired design tokens, Prisma 6 Cloud PostgreSQL schema (11 tables), and idempotent Indonesian seed data.
**UI hint:** no
**Requirements:** FOUND-01, FOUND-02, FOUND-03
**Success Criteria:**
1. `npm run build` succeeds with zero TypeScript or Next.js errors and `postinstall` runs `prisma generate`.
2. `prisma/schema.prisma` defines all 11 relational tables using `DATABASE_URL` and `DIRECT_URL` (no founders/shareholding fields).
3. `npx prisma db seed` populates 6 internal role accounts, 1 demo Supplier account, sample Suppliers, Customers, DOs, WeighbridgeLogs, 4 products, batches, orders, and expenses in Rp & kg.

### Phase 2: Auth, RBAC & Public Corporate Portal
**Goal:** Deliver stateless HTTP-only Cookie JWT authentication, 7-role RBAC enforcement, and the Wilmar-inspired public corporate landing page with integrated demo login.
**UI hint:** yes
**Requirements:** AUTH-01, AUTH-02, PUB-01, PUB-02, PUB-03
**Success Criteria:**
1. Users can log in via the landing page form (or one-click demo fill) and receive an HTTP-only JWT cookie verified by Edge `middleware.ts` and `src/lib/dal.ts`.
2. Unauthenticated or unauthorized role requests to `/dashboard/*` or `/supplier/*` are blocked/redirected.
3. Public landing page renders sticky navbar, hero banner, 2-column company profile & value chain, and filterable 4-product catalog in `#0F4C3A` / `#52796F` / `#F8FAFC` with `Plus Jakarta Sans` + `Inter`.

### Phase 3: Master Data & Supplier DO Workflow
**Goal:** Enable internal CRUD for Suppliers and Customers, Supplier DO submission/rescheduling, and internal DO approval & slot scheduling.
**UI hint:** yes
**Requirements:** DO-01, DO-02, DO-03
**Success Criteria:**
1. Authorized staff can create and edit `Suppliers` (quota, price/kg, transport rate, distance) and `Customers` (B2B/B2C, payment terms).
2. `SUPPLIER` users can submit new DOs, view only their own DOs, request reschedules, and inspect actual weighbridge results.
3. Internal staff can approve/reject DOs and assign arrival slots.

### Phase 4: Weighbridge Auto-Ingest & Raw Material Ledger
**Goal:** Implement automated weighbridge ingestion (`POST /api/weighbridge/ingest`) and simulator UI that records net weight into `RawMaterialInputs` and raw stock without manual weight entry.
**UI hint:** yes
**Requirements:** WB-01, WB-02
**Success Criteria:**
1. `POST /api/weighbridge/ingest` accepts both `X-Device-Secret` and authenticated internal operator sessions, enforcing idempotent `ticket_number`.
2. Ingesting a weighbridge ticket atomically computes `net_weight_kg = gross - tare`, creates `WeighbridgeLogs`, `RawMaterialInputs`, and `InventoryMovements` (`RAW_JANGKOS`, `IN`), and updates DO status to `WEIGHED`/`COMPLETED`.
3. No admin UI form allows manual entry or override of `RawMaterialInputs.weight_kg`.

### Phase 5: Production IPO, QC & Warehouse Inventory
**Goal:** Deliver Production Batch (Input-Process-Output) tracking with automatic shrinkage/yield/HPP calculation, QC checklist, and automated warehouse inventory movements.
**UI hint:** yes
**Requirements:** PROD-01, PROD-02
**Success Criteria:**
1. Production staff can create and complete `ProductionBatches` from `RawMaterialInputs`, automatically calculating `shrinkage_pct`, `yield_pct`, and `calculated_hpp_per_unit`.
2. Completing a batch requires QC checks (`qc_moisture_ok`, `qc_particle_ok`) and atomically records `InventoryMovements` (`RAW_JANGKOS` `OUT` and `FINISHED_GOOD` `IN`).
3. Warehouse staff can view real-time raw material and finished goods balances and movement history.

### Phase 6: B2B/B2C Sales, Operational Expenses & Executive Dashboard
**Goal:** Complete B2B/B2C order management, operational expense tracking, Recharts executive KPIs, and Vercel/Supabase/Neon deployment documentation.
**UI hint:** yes
**Requirements:** BIZ-01, BIZ-02, BIZ-03
**Success Criteria:**
1. Sales staff can create B2B/B2C `Orders` linked to `Customers` and `Products`, atomically deducting `FINISHED_GOOD` stock and tracking `payment_status`.
2. Finance staff can record `OperationalExpenses` across all 6 categories (including `COMPLIANCE_K3_APD` and `KPI_INCENTIVE`).
3. Executive Dashboard displays real-time KPIs and Recharts Input vs Output / financial charts with `tabular-nums`, and `README.md` documents GitHub → Vercel + Supabase/Neon deployment.
