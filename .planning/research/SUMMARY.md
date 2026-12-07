# Project Research Summary: PT SERAYA JANGKOS — SIM Produksi & Bisnis

## Key Findings

### Stack
- **Framework:** `next@15` (`^15.5.29`) + `react@19` + `TypeScript >=5.5` (App Router, Server Actions, Route Handlers). Avoids Next.js 16 (`proxy.ts` breaking rename) and legacy Next.js 14.
- **Database & ORM:** `prisma@6` + `@prisma/client@6` + `tsx` seed runner (`postinstall: "prisma generate"`) with Cloud PostgreSQL (`DATABASE_URL` pooled + `DIRECT_URL` direct for migrations). Neon Free Tier recommended primary (no 7-day inactivity pause), Supabase Free Tier supported.
- **Auth & Validation:** `jose@^6.3.0` (Edge-compatible HTTP-only Cookie JWT), `bcryptjs@^3.0.3` (pure JS), `zod@^4.6.7`. Avoid `jsonwebtoken` in Edge Runtime and native `bcrypt`.
- **UI & Charts:** `tailwindcss@^4.3.5`, `lucide-react`, `recharts@^3.11.3` (with `react-is@19`, `"use client"` wrappers, `next/dynamic(..., { ssr: false })` where needed), `next/font/google` (`Plus Jakarta Sans` + `Inter` + `tabular-nums`).

### Features
- **Table Stakes (v1):** Public corporate portal (Wilmar International editorial style) + integrated login with one-click demo fill; 7-role RBAC (`DIREKTUR`, `KEPALA_PRODUKSI`, `PETUGAS_PRODUKSI`, `PETUGAS_GUDANG`, `PEMASARAN`, `ADMIN_KEUANGAN`, `SUPPLIER`); Supplier DO portal + internal DO scheduling; Master Data (`Suppliers`, `Customers`); automated `WeighbridgeLogs` → `RawMaterialInputs` (`POST /api/weighbridge/ingest`); Production IPO (`ProductionBatches` with shrinkage, yield, auto-HPP, QC gate); immutable `InventoryMovements`; B2B/B2C `Orders`; `OperationalExpenses` (incl. K3/APD & KPI incentives); Executive Dashboard.
- **Excluded (Out of Scope):** Founders/shareholding governance (`share_percentage`), local SQLite, direct RS-232 browser serial, manual admin weight overrides, third-party payment gateways.

### Architecture & Pitfalls
- **Route Groups:** `(public)`, `(supplier)`, `(dashboard)` with Edge `middleware.ts` (`jose` `jwtVerify`) + `server-only` `src/lib/dal.ts` (`requireRole()`, `session.supplierId` row-level scoping).
- **Zero Manual Weight Entry:** `RawMaterialInputs.weighbridge_log_id` `@unique` FK to `WeighbridgeLogs`; `POST /api/weighbridge/ingest` supports both `X-Device-Secret` (timing-safe) and internal operator session, computing `net_weight_kg = gross - tare` server-side inside `prisma.$transaction`.
- **Atomic Inventory & Precision:** Conditional `updateMany` stock checks + immutable `InventoryMovements` in `Serializable` `$transaction`; `@db.Decimal` columns serialized cleanly to DTOs; `Asia/Jakarta` WIB formatting.

## Implications for Roadmap
Recommended 6-phase vertical build order:
1. **Phase 1: Foundation, Cloud PostgreSQL Schema & Seed** — Next.js 15 + Tailwind v4 + Wilmar design tokens, Prisma 6 schema (11 tables, no founders/shares), `prisma/seed.ts`, Vercel-ready config.
2. **Phase 2: Auth, RBAC & Public Corporate Portal** — `jose` HTTP-only Cookie JWT, `middleware.ts`, `dal.ts`, Wilmar-inspired landing page, products catalog, and integrated login with one-click demo fill.
3. **Phase 3: Master Data & Supplier DO Workflow** — `Suppliers` & `Customers` CRUD, Supplier DO portal (request/track/reschedule), internal DO approval & slot scheduling.
4. **Phase 4: Weighbridge Auto-Ingest & Raw Material Ledger** — `POST /api/weighbridge/ingest` (dual-auth, idempotent `ticket_number`, atomic `RawMaterialInputs` + `InventoryMovements`), simulator UI.
5. **Phase 5: Production IPO, QC & Warehouse Inventory** — `ProductionBatches` (shrinkage, yield, auto-HPP, QC gate) + `InventoryMovements` ledger & stock monitoring.
6. **Phase 6: B2B/B2C Sales, Operational Expenses & Executive Dashboard** — `Orders`, `OperationalExpenses` (incl. K3/APD & KPI incentives), Recharts Executive KPIs, and `README.md` Vercel/Supabase/Neon deploy guide.
