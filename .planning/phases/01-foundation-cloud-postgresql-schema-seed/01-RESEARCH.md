# Phase 1: Foundation, Cloud PostgreSQL Schema & Seed - Research

**Researched:** 2026-12-07
**Domain:** Next.js 15 App Router, Tailwind CSS v4, Prisma 6 Cloud PostgreSQL (Neon/Supabase), Vercel Deployment Config
**Confidence:** MEDIUM

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
### Cloud PostgreSQL Provider
- **Neon Free Tier** is the primary documented target in `.env.example` and `README.md` (pooled `DATABASE_URL` + unpooled `DIRECT_URL`, no 7-day inactivity pause), while **Supabase Free Tier** (`?pgbouncer=true` on port `6543` + port `5432` direct) remains fully supported.

### Demo Accounts & Seed Credentials
- Seed 6 internal role accounts (`DIREKTUR`, `KEPALA_PRODUKSI`, `PETUGAS_PRODUKSI`, `PETUGAS_GUDANG`, `PEMASARAN`, `ADMIN_KEUANGAN`) using `@serayajangkos.co.id` emails and 1 demo `SUPPLIER` account (`supplier@mitrajangkos.co.id`), all hashed with `bcryptjs` and a documented demo password (e.g., `Seraya2026!`) for one-click demo fill.
- Founders and shareholding governance (`share_percentage`) are excluded per project decision.

### Numeric Precision & Data Integrity
- Store Rupiah currency amounts as `@db.Decimal(15, 2)`, weights (`kg`) as `@db.Decimal(12, 3)`, and percentages (`shrinkage_pct`, `yield_pct`, `initial_moisture_pct`) as `@db.Decimal(5, 2)`.
- Enforce zero manual weight entry at the schema level: `RawMaterialInputs.weighbridge_log_id` is a required `@unique` foreign key to `WeighbridgeLogs`.

### Design Tokens & Fonts
- Configure `Plus Jakarta Sans` (`--font-jakarta`) and `Inter` (`--font-inter`) via `next/font/google`, mapped in Tailwind v4 `@theme` with `#0F4C3A` (Primary), `#52796F` (Secondary), `#B45309` (Accent), `#F8FAFC` / `#FFFFFF` (Surface), `#0F172A` / `#475569` (Text), `#E2E8F0` (Border), and `tabular-nums` utility support.

### the agent's Discretion
None specified in CONTEXT.md — standard Next.js 15 / Prisma 6 / Tailwind v4 conventions apply.

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within Phase 1 scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| FOUND-01 | Next.js 15 App Router + TypeScript + Tailwind CSS v4 project initialized with Wilmar-inspired design tokens (`#0F4C3A`, `#52796F`, `#B45309`, `#F8FAFC`, `#E2E8F0`), `Plus Jakarta Sans` + `Inter`, and `tabular-nums` | `next@15`, `react@19`, `tailwindcss@4` + `@tailwindcss/postcss@4` CSS-first `@theme` in `src/app/globals.css`, `next/font/google` in `src/app/layout.tsx` |
| FOUND-02 | Prisma 6 PostgreSQL schema (`DATABASE_URL` + `DIRECT_URL`) with 11 relational tables (`Users`, `Suppliers`, `DeliveryOrders`, `WeighbridgeLogs`, `Customers`, `Products`, `RawMaterialInputs`, `ProductionBatches`, `InventoryMovements`, `Orders`, `OperationalExpenses`) — excluding founders/shareholding fields | `prisma@6` + `@prisma/client@6`, `datasource db` with `url` and `directUrl`, exact `@db.Decimal(15,2)`, `(12,3)`, `(5,2)` types, `RawMaterialInputs.weighbridge_log_id @unique` FK |
| FOUND-03 | Vercel-ready build config (`postinstall: prisma generate`, `.env.example`, clean `next.config`, `prisma/seed.ts` with 6 internal role accounts + demo Supplier + sample operational data in Rp & kg) | `package.json` `postinstall` + `prisma.seed` via `tsx`, `bcryptjs` v3 (no `@types/bcryptjs`), idempotent `upsert` seed script, `next.config.ts`, `.env.example` |
</phase_requirements>

## Summary

Phase 1 establishes the greenfield Next.js 15 App Router + TypeScript + Tailwind CSS v4 foundation, the 11-table Prisma 6 Cloud PostgreSQL schema, Vercel-ready build configuration, and idempotent Indonesian seed data (`prisma/seed.ts`) for **PT SERAYA JANGKOS — SIM Produksi & Bisnis**.

Because the repository currently has no `package.json` or `src/` directory, Phase 1 initializes the entire project structure from scratch. Using `next@15` (`^15.5.29`) with `react@19`, `prisma@6` (`^6.19.x`), `tailwindcss@4` (`^4.3.5`), `bcryptjs@^3.0.3`, and `tsx` keeps the stack aligned with `GEMINI.md` and avoids Next.js 16's `proxy.ts` breaking change as well as Prisma 7's `@prisma/adapter-pg` refactor.

**Primary recommendation:** Initialize Next.js 15 + Tailwind v4 `@theme` + `next/font/google`, define the 11-table `prisma/schema.prisma` with `DATABASE_URL` + `DIRECT_URL` and strict `@db.Decimal` / `@unique` constraints, and ship an idempotent `prisma/seed.ts` using `tsx` and `bcryptjs` so `npx prisma generate` and `npm run build` succeed cleanly on Vercel.

## Project Constraints (from GEMINI.md)

- **Tech Stack**: Next.js 14/15 (App Router), TypeScript (`>=5.5`), Tailwind CSS v4, Lucide Icons, Recharts (with `react-is@19` when used in later phases), Prisma 6 ORM, Cloud PostgreSQL (Neon primary / Supabase supported via `DATABASE_URL` & `DIRECT_URL`), Zod v4, Cookie JWT (`jose`) + `bcryptjs` (v3, no `@types/bcryptjs`).
- **Deployment Target**: Single GitHub repo ready for Vercel Free Tier (`postinstall: "prisma generate"`, `.env.example`, no persistent local filesystem dependency, no SQLite).
- **Data Integrity**: `RawMaterialInputs` weight must come from `WeighbridgeLogs` (`weighbridge_log_id @unique` FK), never manual admin input.
- **Language**: All UI, labels, and seed data in Indonesian with Rupiah (`Rp`) and kilogram (`kg`).
- **Out of Scope**: Founders & `share_percentage` governance excluded.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Design tokens, fonts, & `tabular-nums` | Browser / Client (`globals.css`, `layout.tsx`) | — | Tailwind v4 `@theme` and `next/font/google` CSS variables compile at build time with zero-CLS |
| Relational schema & constraints | Database / Storage (`prisma/schema.prisma`) | API / Backend (`src/lib/prisma.ts`) | PostgreSQL enforces `@db.Decimal` precision, FKs, and `@unique` `weighbridge_log_id` |
| Seed orchestration | Database / Storage (`prisma/seed.ts`) | — | Idempotent `tsx` script populates initial roles, master data, and sample transactions |
| Build & env configuration | Frontend Server / Vercel (`package.json`, `next.config.ts`, `.env.example`) | — | `postinstall: "prisma generate"` ensures Prisma Client exists during Vercel builds |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `next` | `^15.5.29` `[ASSUMED]` | Fullstack App Router framework | Preserves `middleware.ts`, uncached `fetch` defaults, React 19 support |
| `react` / `react-dom` | `^19.0.0` `[ASSUMED]` | UI runtime | Native pair for Next.js 15 |
| `typescript` | `^5.7.0` `[ASSUMED]` | Static typing (`>=5.5` required for Zod v4) | End-to-end type safety |
| `prisma` / `@prisma/client` | `^6.19.0` `[ASSUMED]` | ORM, migrations, client | Native `url` + `directUrl` in `schema.prisma` |
| `tailwindcss` / `@tailwindcss/postcss` | `^4.3.5` `[ASSUMED]` | Utility CSS & `@theme` tokens | CSS-first config, native `tabular-nums` |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `bcryptjs` | `^3.0.3` `[ASSUMED]` | Pure-JS password hashing | Seed & auth; ships built-in TS types (do NOT install `@types/bcryptjs`) |
| `tsx` | `^4.19.0` `[ASSUMED]` | Run `prisma/seed.ts` | `npx prisma db seed` |
| `lucide-react` | `^1.88.0` `[ASSUMED]` | SVG icons | Corporate & operational UI |
| `zod` | `^4.6.7` `[ASSUMED]` | Runtime validation | Env & API payload validation |

**Installation:**
```bash
npm.cmd install next@15 react@19 react-dom@19 @prisma/client@6 bcryptjs lucide-react zod
npm.cmd install -D prisma@6 tsx typescript @types/node @types/react@19 @types/react-dom@19 tailwindcss@4 @tailwindcss/postcss@4 eslint eslint-config-next@15
```

> **Note:** `npm view` could not reach `registry.npmjs.org` in this offline sandbox (`ENOTFOUND`), so exact latest patch versions are tagged `[ASSUMED]` based on `GEMINI.md` (`research/STACK.md`) and should be confirmed during `npm install`.

## Architecture Patterns

### Recommended Project Structure
```
c:\SIM Seraya\
├── prisma/
│   ├── schema.prisma        # 11-table Cloud PostgreSQL schema
│   └── seed.ts              # Idempotent Indonesian seed data
├── src/
│   ├── app/
│   │   ├── globals.css      # Tailwind v4 @import "tailwindcss" + @theme tokens
│   │   ├── layout.tsx       # Plus Jakarta Sans + Inter (next/font/google)
│   │   └── page.tsx         # Initial placeholder / health check page
│   └── lib/
│       └── prisma.ts        # Global singleton PrismaClient for serverless/dev
├── .env.example             # Neon primary + Supabase alternative + JWT_SECRET + WEIGHBRIDGE_DEVICE_SECRET
├── next.config.ts           # Clean Next.js 15 config
├── postcss.config.mjs       # @tailwindcss/postcss plugin
├── tsconfig.json            # Strict TS config with @/* -> ./src/*
└── package.json             # postinstall: "prisma generate", prisma.seed: "tsx prisma/seed.ts"
```

### Pattern 1: Tailwind v4 `@theme` + `next/font/google` + `tabular-nums`
In `src/app/layout.tsx`, load `Plus_Jakarta_Sans` (`--font-jakarta`) and `Inter` (`--font-inter`) and apply their CSS variables to `<html>`. In `src/app/globals.css`, map them in `@theme`:
```css
@import "tailwindcss";

@theme {
  --font-heading: var(--font-jakarta), ui-sans-serif, system-ui, sans-serif;
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;

  --color-primary: #0F4C3A;
  --color-secondary: #52796F;
  --color-accent: #B45309;
  --color-surface: #FFFFFF;
  --color-surface-muted: #F8FAFC;
  --color-ink: #0F172A;
  --color-ink-muted: #475569;
  --color-border: #E2E8F0;
}
```
Use Tailwind's built-in `tabular-nums` utility (`font-variant-numeric: tabular-nums`) on all Rupiah, kg, percentage, and HPP cells.

### Pattern 2: Prisma 6 Cloud PostgreSQL Schema (11 Tables)
`prisma/schema.prisma` uses `provider = "postgresql"`, `url = env("DATABASE_URL")`, and `directUrl = env("DIRECT_URL")`.
The 11 tables (excluding founders/shareholding):
1. `User` (`users`) — `id`, `name`, `email` (`@unique`), `password_hash`, `role` (`Role` enum: `DIREKTUR`, `KEPALA_PRODUKSI`, `PETUGAS_PRODUKSI`, `PETUGAS_GUDANG`, `PEMASARAN`, `ADMIN_KEUANGAN`, `SUPPLIER`), `supplier_id` (nullable FK to `Supplier`), `is_active`, `created_at`, `updated_at`.
2. `Supplier` (`suppliers`) — `id`, `code` (`@unique`), `name`, `category` (`PKS_SWASTA`, `PKS_BUMN`, `KEBUN_PLASMA`, `PENGEPUL`), `contact_person`, `phone`, `address`, `monthly_quota_kg` (`@db.Decimal(12, 3)`), `price_per_kg` (`@db.Decimal(15, 2)`), `transport_rate_per_kg` (`@db.Decimal(15, 2)`), `distance_km` (`@db.Decimal(8, 2)`), `is_active`, `created_at`, `updated_at`.
3. `DeliveryOrder` (`delivery_orders`) — `id`, `do_number` (`@unique`), `supplier_id`, `scheduled_date`, `estimated_weight_kg` (`@db.Decimal(12, 3)`), `vehicle_plate`, `driver_name`, `status` (`DOStatus` enum: `REQUESTED`, `APPROVED`, `RESCHEDULED`, `IN_TRANSIT`, `WEIGHED`, `COMPLETED`, `REJECTED`), `notes`, `created_at`, `updated_at`.
4. `WeighbridgeLog` (`weighbridge_logs`) — `id`, `ticket_number` (`@unique`), `delivery_order_id` (`@unique` or FK), `supplier_id`, `vehicle_plate`, `gross_weight_kg` (`@db.Decimal(12, 3)`), `tare_weight_kg` (`@db.Decimal(12, 3)`), `net_weight_kg` (`@db.Decimal(12, 3)`), `initial_moisture_pct` (`@db.Decimal(5, 2)`), `weighed_at`, `operator_id` (nullable FK to `User`), `source` (`HARDWARE_BRIDGE` | `WEB_SIMULATOR`), `created_at`.
5. `RawMaterialInput` (`raw_material_inputs`) — `id`, `weighbridge_log_id` (`@unique` FK to `WeighbridgeLog` — enforces zero manual weight entry), `supplier_id`, `received_weight_kg` (`@db.Decimal(12, 3)`), `unit_cost_rp` (`@db.Decimal(15, 2)`), `total_cost_rp` (`@db.Decimal(15, 2)`), `received_at`, `created_at`.
6. `Product` (`products`) — `id`, `sku` (`@unique`), `name`, `category` (`KOMPOS_ORGANIK`, `MULSA_TANAMAN`, `MEDIA_TANAM`, `BRIKET_BIOMASSA`), `phase` (`FASE_1_B2B`, `FASE_2_EKSPANSI`), `unit` (`kg`), `selling_price_per_kg` (`@db.Decimal(15, 2)`), `current_stock_kg` (`@db.Decimal(12, 3)`), `min_stock_kg` (`@db.Decimal(12, 3)`), `description`, `is_active`, `created_at`, `updated_at`.
7. `ProductionBatch` (`production_batches`) — `id`, `batch_code` (`@unique`), `product_id`, `production_date`, `allocated_weight_kg` (`@db.Decimal(12, 3)`), `shrinkage_pct` (`@db.Decimal(5, 2)`), `net_output_kg` (`@db.Decimal(12, 3)`), `reject_weight_kg` (`@db.Decimal(12, 3)`), `yield_pct` (`@db.Decimal(5, 2)`), `calculated_hpp_per_unit` (`@db.Decimal(15, 2)`), `qc_moisture_ok` (`Boolean`), `qc_particle_ok` (`Boolean`), `status` (`IN_PROGRESS`, `QC_PENDING`, `COMPLETED`, `REJECTED`), `pic_id` (FK to `User`), `created_at`, `updated_at`.
8. `InventoryMovement` (`inventory_movements`) — `id`, `item_type` (`RAW_JANGKOS`, `FINISHED_GOOD`), `product_id` (nullable FK to `Product`), `movement_type` (`IN`, `OUT`, `ADJUSTMENT`), `quantity_kg` (`@db.Decimal(12, 3)`), `reference_type` (`WEIGHBRIDGE`, `PRODUCTION`, `ORDER`, `MANUAL`), `reference_id`, `notes`, `created_at`.
9. `Customer` (`customers`) — `id`, `code` (`@unique`), `name`, `segment` (`B2B`, `B2C`), `contact_person`, `phone`, `address`, `payment_term` (`COD`, `NET_14`, `NET_30`), `is_active`, `created_at`, `updated_at`.
10. `Order` (`orders`) — `id`, `order_number` (`@unique`), `customer_id`, `product_id`, `quantity_kg` (`@db.Decimal(12, 3)`), `unit_price_rp` (`@db.Decimal(15, 2)`), `total_amount_rp` (`@db.Decimal(15, 2)`), `payment_term` (`COD`, `NET_14`, `NET_30`), `payment_status` (`UNPAID`, `PARTIAL`, `PAID`), `order_status` (`PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`), `ordered_at`, `created_at`, `updated_at`.
11. `OperationalExpense` (`operational_expenses`) — `id`, `expense_code` (`@unique`), `category` (`VARIABLE_PRODUCTION`, `VARIABLE_LOGISTICS`, `FIXED_SALARY`, `FIXED_DEPRECIATION`, `COMPLIANCE_K3_APD`, `KPI_INCENTIVE`), `description`, `amount_rp` (`@db.Decimal(15, 2)`), `expense_date`, `recorded_by_id` (FK to `User`), `created_at`, `updated_at`.

### Pattern 3: Global Singleton `PrismaClient` (`src/lib/prisma.ts`)
Prevent connection pool exhaustion during Next.js hot-reloads in development:
```ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

### Pattern 4: Idempotent `prisma/seed.ts`
- Use `bcryptjs.hash('Seraya2026!', 10)` for all 7 demo accounts (6 `@serayajangkos.co.id` internal roles + `supplier@mitrajangkos.co.id`).
- Use `prisma.<model>.upsert(...)` keyed on unique fields (`email`, `code`, `sku`, `do_number`, `ticket_number`, `batch_code`, `order_number`, `expense_code`) so `npx prisma db seed` can be re-run safely without duplicate errors.
- Seed 4 Jangkos products: `Kompos Organik Jangkos`, `Mulsa Tanaman`, `Media Tanam`, `Briket Biomassa` with realistic Indonesian `Rp` prices and `kg` stock.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Password hashing | Custom crypto/SHA256 | `bcryptjs` v3 | Salted adaptive hashing, pure JS (Vercel-safe) |
| CSS utility system | Custom SCSS/CSS grid | Tailwind CSS v4 `@theme` | Built-in `tabular-nums`, zero config boilerplate |
| DB connection pooling | Manual `pg.Pool` | Prisma 6 `DATABASE_URL` + `DIRECT_URL` | Handles serverless pooling & migrations cleanly |

## Common Pitfalls

### Pitfall 1: Windows PowerShell `npm.ps1` Execution Policy
**What goes wrong:** Running `npm` or `npx` in Windows PowerShell fails with `PSSecurityException` (`running scripts is disabled on this system`).
**How to avoid:** Use `npm.cmd` and `npx.cmd` in PowerShell commands.

### Pitfall 2: Installing `@types/bcryptjs` with `bcryptjs@3`
**What goes wrong:** `bcryptjs` v3 ships its own TypeScript declarations; adding `@types/bcryptjs` causes type conflicts.
**How to avoid:** Install `bcryptjs` only, never `@types/bcryptjs`.

### Pitfall 3: Missing `postinstall: "prisma generate"` on Vercel
**What goes wrong:** Vercel caches `node_modules` or runs `next build` without generating Prisma Client, causing `@prisma/client` runtime errors.
**How to avoid:** Add `"postinstall": "prisma generate"` to `package.json` scripts.

### Pitfall 4: Supabase Pooled Connection Prepared Statement Error
**What goes wrong:** Using Supabase port `6543` without `?pgbouncer=true` causes `prepared statement already exists` errors.
**How to avoid:** Document Neon (`DATABASE_URL` pooled + `DIRECT_URL` unpooled) as primary in `.env.example`, and include `?pgbouncer=true` in the commented Supabase example.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js 15 & Prisma 6 | ✓ | `v24.20.0` `[VERIFIED: node --version]` | — |
| `npm.cmd` / `npx.cmd` | Package install & Prisma CLI | ✓ | `11.19.0` `[VERIFIED: npm.cmd --version]` | — |
| Cloud PostgreSQL (Neon/Supabase) | `prisma db push` / `seed` | User-provisioned | — | Schema & client generation (`prisma generate` + `prisma validate`) work offline without live DB |

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | TypeScript (`tsc --noEmit`), Prisma CLI (`prisma validate`, `prisma generate`), Next.js build (`next build`) |
| Config file | `tsconfig.json`, `prisma/schema.prisma`, `next.config.ts` |
| Quick run command | `npx.cmd prisma validate; npx.cmd tsc --noEmit` |
| Full suite command | `npm.cmd run build` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| FOUND-01 | Next.js 15 + Tailwind v4 + fonts + `tabular-nums` compiles | build | `npm.cmd run build` | ❌ Wave 0 |
| FOUND-02 | 11-table Prisma 6 schema valid & generates client | schema | `npx.cmd prisma validate; npx.cmd prisma generate` | ❌ Wave 0 |
| FOUND-03 | `seed.ts` typechecks & Vercel config valid | typecheck | `npx.cmd tsc --noEmit` | ❌ Wave 0 |

### Wave 0 Gaps
- All project files (`package.json`, `prisma/schema.prisma`, `prisma/seed.ts`, `src/app/layout.tsx`, `src/app/globals.css`, `src/lib/prisma.ts`, `.env.example`, `next.config.ts`) are created in Phase 1.

## Security Domain

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | yes (seed) | `bcryptjs` salted hashes (`Seraya2026!`) — no plaintext passwords in DB |
| V5 Input Validation | yes (schema) | PostgreSQL `@db.Decimal` precision & `@unique` FK constraints |
| V6 Cryptography | yes (env) | `.env.example` documents `JWT_SECRET` and `WEIGHBRIDGE_DEVICE_SECRET` placeholders; `.env` gitignored |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Exact npm patch versions (`next@^15.5.29`, `prisma@^6.19.0`, `tailwindcss@^4.3.5`, `bcryptjs@^3.0.3`, `tsx@^4.19.0`) | Standard Stack | Low — `npm.cmd install` resolves compatible semver ranges |

## Sources

### Primary (HIGH confidence)
- `c:/SIM Seraya/.planning/phases/01-foundation-cloud-postgresql-schema-seed/01-CONTEXT.md` — locked decisions for Phase 1
- `c:/SIM Seraya/GEMINI.md` — project constraints & stack specifications

### Secondary (MEDIUM confidence)
- `c:/SIM Seraya/.planning/research/SUMMARY.md` — architecture & pitfall synthesis

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM - aligned with `GEMINI.md`; npm registry offline in sandbox
- Architecture: HIGH - locked by `01-CONTEXT.md` and `REQUIREMENTS.md`
- Pitfalls: HIGH - verified Windows `npm.cmd` behavior and Vercel/Prisma patterns

**Research date:** 2026-12-07
**Valid until:** 2027-01-06
