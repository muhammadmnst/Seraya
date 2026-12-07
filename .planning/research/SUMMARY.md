# Project Research Summary

**Project:** PT SERAYA JANGKOS — SIM Produksi & Bisnis
**Domain:** Agribusiness Palm Oil EFB (*Jangkos*) Circular Economy Manufacturing ERP/SIM & Corporate Portal
**Researched:** 2026-12-07
**Confidence:** MEDIUM-HIGH

## Executive Summary

PT SERAYA JANGKOS — SIM Produksi & Bisnis is a dual-purpose fullstack agribusiness web application combining a Wilmar International-inspired public corporate portal with a 7-role RBAC internal Management Information System (SIM) and Supplier Delivery Order (DO) portal. In palm oil Empty Fruit Bunch (*jangkos*) circular economy manufacturing, operational credibility depends on end-to-end mass balance and financial traceability: tracking raw EFB from supplier DO scheduling through tamper-resistant weighbridge capture, biological composting (where 45–60% moisture shrinkage occurs), quality-gated finished goods inventory, B2B/B2C sales, and operational expenses (including K3/APD and KPI incentives). Experts build this type of system as a **Single-Repository Modular Monolith** on **Next.js 15 App Router** backed by **Cloud PostgreSQL** (Neon or Supabase) via **Prisma ORM**, enforcing all business math and stock invariants inside serializable database transactions rather than trusting client state or browser-only guards.

The recommended approach pins **Next.js `15.5.x`** (preserving `middleware.ts` and React 19 RSC/Server Actions), **Prisma `6.x`** (supporting native `DATABASE_URL` + `DIRECT_URL` in `prisma/schema.prisma`), **Tailwind CSS v4**, **`jose` + `bcryptjs`** for stateless HTTP-only JWT sessions compatible with Edge Runtime, **Zod v4** for trust-boundary validation, and **Recharts v3 + `react-is@19`** for executive KPI visualizations. Every critical operational invariant is enforced structurally in PostgreSQL and a server-only Data Access Layer (`src/lib/dal.ts`): `RawMaterialInput` requires a non-nullable `@unique` foreign key to `WeighbridgeLog` (eliminating manual admin weight entry), `POST /api/weighbridge/ingest` supports dual authentication (timing-safe Device API Key for physical bridges and internal operator sessions for the built-in Web Simulator), and `InventoryBalance` + append-only `InventoryMovement` rows update atomically inside `prisma.$transaction`.

The primary technical and operational risks center on **serverless database connection exhaustion**, **Edge vs. Node runtime mismatches**, **inventory/weighbridge concurrency**, and **cost/HPP history corruption**. Specifically, omitting `DIRECT_URL` or `?pgbouncer=true&connection_limit=1` breaks Vercel + Supabase/Neon deployments; importing `jsonwebtoken` or `prisma` in `middleware.ts` crashes Edge builds; relying solely on middleware exposes Server Actions/API routes to direct invocation; and passing unserialized Prisma `Decimal` objects or UTC-formatted dates across the RSC boundary causes runtime crashes and `Asia/Jakarta` (WIB) day-boundary bugs. Mitigating these risks requires establishing the pooled DB singleton, `jose` DAL guard, `Decimal` DTO serializers, and WIB formatting utilities in Phase 1 before any domain module is built.

## Key Findings

### Recommended Stack

The stack balances strict compatibility with Vercel Free Tier serverless constraints against `PROJECT.md` requirements (`Next.js 14/15`, Cloud PostgreSQL `DATABASE_URL` + `DIRECT_URL`, Cookie JWT, and Wilmar-style UI). Explicitly pinning `next@15` and `prisma@6` prevents breaking shifts from Next.js 16 (`proxy.ts`) and Prisma 7 (`prisma.config.ts` / `@prisma/adapter-pg`). See [STACK.md](file:///c:/SIM%20Seraya/.planning/research/STACK.md) for exact versions and scripts.

**Core technologies:**
- **Next.js `^15.5.29` + React `^19.0.0` + TypeScript `>=5.5.0`:** Fullstack RSC, Server Actions, Route Handlers, and `middleware.ts` with uncached `fetch` defaults (vital for real-time stock/weighbridge reads) and TS 5.5+ support for Zod v4 inference.
- **Prisma `^6.19.x` + Cloud PostgreSQL (Neon primary / Supabase supported):** Type-safe ORM preserving `url` + `directUrl` in `schema.prisma` with `"postinstall": "prisma generate"`. **Neon Free Tier** is preferred for zero-maintenance Vercel hosting (auto-wakes in <1s without Supabase's 7-day inactivity lock), while **Supabase Free Tier** requires `?pgbouncer=true` on port `6543`.
- **`jose` `^6.3.0` + `bcryptjs` `^3.0.3`:** Web Crypto-based JWT verification in Edge `middleware.ts` paired with pure-JS password hashing in Node.js (avoiding `jsonwebtoken` Edge crashes and native `bcrypt` `node-gyp` build failures; do not install `@types/bcryptjs`).
- **Tailwind CSS `^4.3.5` + `next/font/google` + `lucide-react` `^1.88.0`:** CSS-first `@theme` tokens (`#0F4C3A`, `#52796F`, `#B45309`), `Plus Jakarta Sans` + `Inter`, and native `tabular-nums` alignment for Rupiah, kg, shrinkage %, and HPP tables.
- **`zod` `^4.6.7` + `recharts` `^3.11.3` + `react-is` `^19.0.0`:** Strict schema validation at all boundaries and React 19-compatible client-only executive charts.

### Expected Features

Feature scope pairs a credible Wilmar-inspired B2B corporate front door with an unbroken operational chain across 7 roles (`DIREKTUR`, `KEPALA_PRODUKSI`, `PETUGAS_PRODUKSI`, `PETUGAS_GUDANG`, `PEMASARAN`, `ADMIN_KEUANGAN`, `SUPPLIER`). See [FEATURES.md](file:///c:/SIM%20Seraya/.planning/research/FEATURES.md) for the full prioritization matrix and edge-state rules.

**Must have (table stakes):**
- **7-Role RBAC & Stateless Session Auth** — HTTP-only Cookie JWT enforced in Edge Middleware and every DAL/API handler.
- **Public Corporate Portal & Phased Product Catalog** — Sticky white navbar, hero banner, 2-column circular value chain (4 business objectives + local empowerment), local SVG assets, and filterable catalog (`Fase 1 B2B` vs `Fase 2 Ekspansi`).
- **Master Data (`Suppliers`, `Customers`, `Products`)** — Monthly supplier quotas (kg), agreed prices/kg, freight tariffs, distance km, B2B/B2C customer segments, and `COD`/`NET_14`/`NET_30` terms (soft-deactivation only).
- **Supplier DO Portal & Internal Arrival Schedule** — Supplier self-service DO booking, reschedule flow (`PENDING`/`APPROVED` states only), status tracking, and actual weighbridge weight visibility.
- **Raw Material Receiving (`WeighbridgeLogs` → `RawMaterialInputs`)** — Immutable Gross/Tare/Net (`kg`) ledger populated strictly via weighbridge ingest.
- **Production IPO, Atomic Inventory, Orders & Expenses** — `ProductionBatches` consuming raw jangkos, append-only `InventoryMovements`, B2B/B2C `Orders` with stock validation, `OperationalExpenses` (including K3/APD & KPI incentives), and Bahasa Indonesia `Rp`/`kg` formatting.

**Should have (competitive differentiators):**
- **Zero-Manual-Weight Weighbridge Auto-Ingest + Dual-Auth Web Simulator** — `POST /api/weighbridge/ingest` locking completed DOs against duplicate tickets (`409 Conflict`) and removing admin weight-override forms.
- **Auto Shrinkage (45–60% EFB profile), Yield & Batch HPP/kg + Mandatory QC Gate** — Server-computed `shrinkage_pct`, `yield_pct`, and `hpp_per_unit` absorbing raw + freight + allocated ops/K3/KPI costs, gating finished stock release behind `qc_moisture_ok && qc_particle_ok`.
- **One-Click Demo Fill on Integrated Login** — Instant 7-role evaluation gated behind `NEXT_PUBLIC_DEMO_MODE` for safe transition to live plant production.
- **Executive Dashboard** — Single-pane Recharts Input vs. Output, HPP/margin, quota utilization, and K3/KPI spend telemetry.

**Defer (v2+ / explicitly excluded):**
- **Explicitly Out of Scope (v1):** Founder equity/shareholding governance (`share_percentage`), local SQLite, browser WebSerial RS-232 integration, third-party payment gateways (Midtrans/Xendit), and full double-entry e-Faktur accounting.
- **Defer to v1.x / v2+:** Printable QR-coded PDF Weighbridge Tickets / Surat Jalan, automated overdue receivables aging alerts, Excel/CSV accounting exports, physical RS-232 serial-to-HTTP edge bridge daemon, and multi-plant warehouse transfers.

### Architecture Approach

The system uses a three-zone Next.js App Router structure—`(public)`, `(supplier)`, and `(dashboard)`—sitting above a shared `'server-only'` Data Access Layer (`src/lib/dal.ts`) and transactional service layer (`src/lib/services/*.ts`). Both Server Actions (for UI workflows) and Route Handlers (for `/api/auth/*` and machine-to-machine `/api/weighbridge/ingest`) invoke the same service functions so business rules never drift. See [ARCHITECTURE.md](file:///c:/SIM%20Seraya/.planning/research/ARCHITECTURE.md) for the full directory layout, RBAC matrix, and ERD.

**Major components:**
1. **Edge Perimeter (`src/middleware.ts` + `src/lib/rbac.ts`)** — Optimistic `jose` JWT check and role-prefix routing (`/supplier/*` vs `/dashboard/*`), bypassing public pages and `/api/weighbridge/ingest`.
2. **Server-Only DAL & Dual Auth (`src/lib/dal.ts`, `src/lib/weighbridge-auth.ts`)** — Authoritative per-request `requireRole()` verification (checking `user.isActive` in PostgreSQL via React `cache()`), strict `session.supplierId` tenant scoping for `SUPPLIER`, and `crypto.timingSafeEqual` Device API Key vs. Simulator Session authentication.
3. **Atomic Domain Services & Materialized Ledger (`src/lib/services/*.ts`, `prisma/schema.prisma`)** — `Serializable` `prisma.$transaction` workflows computing `net_weight_kg`, `shrinkage_pct`, `yield_pct`, `hpp_per_unit`, and updating `InventoryBalance` + `InventoryMovement` together with sorted lock ordering to prevent negative-stock races.

### Critical Pitfalls

See [PITFALLS.md](file:///c:/SIM%20Seraya/.planning/research/PITFALLS.md) for all 8 mapped pitfalls, warning signs, and recovery playbooks. Top 5 critical risks:

1. **Serverless Connection Exhaustion & Pooler Misconfiguration** — Prevent by configuring both pooled `DATABASE_URL` (`?pgbouncer=true&connection_limit=1` on Supabase or `-pooler` + `connect_timeout=15` on Neon) and `DIRECT_URL` (port `5432`) in `schema.prisma`, enforcing a `globalThis` Prisma singleton, and adding `"postinstall": "prisma generate"`.
2. **Edge Runtime Crypto Crashes & Middleware-Only Auth Bypass (CVE-2025-29927 class)** — Prevent by keeping `jsonwebtoken`, `bcryptjs`, and `prisma` completely out of `middleware.ts` (use `jose` only in Edge), pinning patched `next@15.5.x`, and enforcing `requireRole()` inside every Server Action, RSC page, and Route Handler.
3. **Non-Idempotent Weighbridge Ingest & Manual Weight Integrity Leak** — Prevent by adding `@unique` on `WeighbridgeLogs.ticket_no` and `RawMaterialInputs.weighbridgeLogId`, computing `net = gross - tare` server-side inside `$transaction`, banning manual weight inputs in UI/API, and keeping `WEIGHBRIDGE_API_KEY` strictly server-side (never `NEXT_PUBLIC_*`).
4. **Inventory Stock Race Conditions & Ledger Drift** — Prevent by executing atomic conditional decrements (`where: { id, stock_kg: { gte: qty } }`) alongside append-only `InventoryMovements` inserts in the same `$transaction`, never running external HTTP calls inside transactions.
5. **Prisma `Decimal` RSC Serialization Crashes, Mutable HPP, & WIB Hydration Mismatches** — Prevent by storing currency/weights/percentages as `@db.Decimal`, converting all `Decimal`/`Date` fields via a DTO serializer (`src/lib/serializers.ts`) before passing to Client Components, persisting immutable cost/HPP snapshots on `RawMaterialInputs`/`ProductionBatches`/`OrderItems`, and explicitly using `timeZone: 'Asia/Jakarta'` in `src/lib/format.ts` and dynamic client wrappers (`ssr: false` / `isMounted`) for Recharts.

## Implications for Roadmap

Based on strict upstream data and security dependencies—where Auth/DAL protects Master Data, Master Data enables Supplier DOs, Approved DOs feed Weighbridge Ingest, Weighbridge Ingest feeds Raw Material Inventory, Production IPO feeds Finished Goods, and Sales/Expenses complete the Executive KPI picture—a **7-phase roadmap** provides clean vertical verification gates:

### Phase 1: Project Foundation, Cloud PostgreSQL Schema & Core Utilities
**Rationale:** Serverless pooling, `Decimal` precision, WIB timezone handling, and Wilmar design tokens affect every subsequent module; fixing them retroactively causes cross-cutting rewrites.
**Delivers:** Next.js 15 + Tailwind v4 (`#0F4C3A`/`#52796F`/`#B45309`, `Plus Jakarta Sans` + `Inter`, `tabular-nums`), complete `prisma/schema.prisma` (`DATABASE_URL` + `DIRECT_URL`, all tables, `@unique` constraints, indexes), `src/lib/prisma.ts`, `src/lib/format.ts` (`Asia/Jakarta` + IDR/kg), `src/lib/serializers.ts`, `/api/health`, `.env.example`, and `postinstall: prisma generate`.
**Addresses:** Indonesian localization & numeric formatting foundation; Cloud PostgreSQL readiness.
**Avoids:** Pitfall 1 (connection exhaustion/pooler errors), Pitfall 5 (`Float` drift / `Decimal` serialization crashes), Pitfall 7 (WIB midnight mismatches).

### Phase 2: Defense-in-Depth Auth, 7-Role RBAC & Wilmar Corporate Portal
**Rationale:** Every workspace route, Server Action, and API endpoint depends on the `jose` + `bcryptjs` + DAL security perimeter before domain CRUD is exposed.
**Delivers:** `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `src/middleware.ts` (`jose` Edge gate), `src/lib/rbac.ts`, `src/lib/dal.ts` (`requireRole`), and the public Wilmar-inspired corporate portal (`/`) with 2-column circular value chain, 4 business objectives, local SVG visuals, filterable Phase 1/2 product catalog, and integrated login with `NEXT_PUBLIC_DEMO_MODE`-gated one-click demo fill.
**Uses:** `jose`, `bcryptjs`, `zod`, `ui-ux-pro-max` / `/gsd-ui-phase`.
**Implements:** Edge Perimeter, Server-Only DAL, Corporate Public Zone.
**Avoids:** Pitfall 2 (Edge crypto crashes & middleware-only RBAC bypass), Pitfall 8 (un-gated demo mode).

### Phase 3: Master Data (`Suppliers`, `Customers`, `Products`) & Supplier DO Workflow
**Rationale:** Weighbridge ingestion and sales orders require valid supplier contracts (quotas, price/kg, freight), customer segments/terms, and approved Delivery Orders.
**Delivers:** `/dashboard/mitra` (Suppliers & Customers CRUD with soft-deactivation and transaction history), `/supplier/*` (tenant-scoped DO submission, status tracking, reschedule requests, weighbridge receipt view), and `/dashboard/jadwal-do` (internal DO approval, arrival slot scheduling, and live monthly quota checks).
**Addresses:** Master Data, Supplier Portal, Internal Delivery Schedule.
**Avoids:** Pitfall 6 (Supplier IDOR via strict `session.supplierId` scoping, monthly quota over-run).

### Phase 4: Weighbridge Auto-Ingest (`POST /api/weighbridge/ingest`) & Web Simulator
**Rationale:** Enforces the project's core value—zero manual weight entry—establishing the sole authoritative source for `RawMaterialInputs` before production consumes raw jangkos.
**Delivers:** `src/lib/weighbridge-auth.ts` (dual auth: `timingSafeEqual` Device API Key OR internal operational session), `weighbridge.service.ts` (idempotent `ticketNo`, server-side `gross - tare`, cost snapshot, atomic `WeighbridgeLog` → `RawMaterialInput` → `InventoryMovement` + `InventoryBalance`, DO completion + >15% variance flagging), and `/dashboard/timbangan` Web Simulator & log monitor.
**Addresses:** Zero-manual-weight weighbridge ingest & anti-fraud lock.
**Avoids:** Pitfall 3 (duplicate ticket submission, manual weight override, `NEXT_PUBLIC_*` key leak).

### Phase 5: Production (IPO) Module & Warehouse Inventory Ledger
**Rationale:** Converts weighed raw jangkos into QC-released finished goods (`Kompos Organik`, `Mulsa`, `Media Tanam`, `Briket`) while locking down mass-balance math and stock integrity.
**Delivers:** `production.service.ts` & `inventory.service.ts`, `/dashboard/produksi` (`ProductionBatches` with server-computed `shrinkage_pct`, `yield_pct`, auto HPP/unit snapshot, abnormal >65% shrinkage alert, and mandatory `qc_moisture_ok` + `qc_particle_ok` release gate), and `/dashboard/gudang` (`InventoryBalance` + immutable `InventoryMovements` audit ledger with controlled adjustments).
**Addresses:** Production Batch IPO, Auto HPP & Shrinkage analytics, Mandatory QC Gate, Automated Inventory Ledger.
**Avoids:** Pitfall 4 (stock race conditions & ledger drift), Pitfall 5 (mutable historical HPP).

### Phase 6: B2B/B2C Sales Orders & Operational Expenses (K3/APD & KPI)
**Rationale:** Depends on QC-released finished goods stock from Phase 5 and supplies revenue/expense ledgers needed for executive profitability reporting.
**Delivers:** `order.service.ts` (deadlock-safe sorted `productId` deduction, authoritative server product pricing + HPP snapshot, `COD`/`NET_14`/`NET_30` & payment status workflow), `/dashboard/penjualan` (Order creation, fulfillment, finance payment status updates), and `/dashboard/biaya` (`OperationalExpenses` CRUD with `K3_APD`, `KPI_INCENTIVE`, production, logistics, and admin categories).
**Addresses:** B2B/B2C Order Management, Operational Expense Tracking.
**Avoids:** Pitfall 4 (overselling concurrent stock), Pitfall 5 (client-trusted order totals/prices).

### Phase 7: Executive Dashboard, Comprehensive Indonesian Seed & Deployment Verification
**Rationale:** Aggregates live telemetry across all upstream modules once transactions exist, and verifies clean serverless build/deployment on Vercel + Cloud PostgreSQL.
**Delivers:** Role-aware `/dashboard` KPI cockpit (`Promise.all` parallel queries, Recharts Input vs. Output, shrinkage/yield, HPP margin, quota utilization, and K3/KPI spend inside client-only dynamic wrappers), idempotent `prisma/seed.ts` (6 internal accounts, demo Supplier, sample PKS/Plasma/Pengepul suppliers, B2B/B2C customers, 4 Jangkos products, DOs, WeighbridgeLogs, batches, orders, and expenses in `Rp` and `kg`), `README.md` deploy guide, and end-to-end Vercel/PostgreSQL smoke checks.
**Addresses:** Executive Dashboard, Indonesian Seed Data, Vercel Deployment Readiness.
**Avoids:** Pitfall 7 (Recharts SSR `width(-1)` / hydration mismatches), Pitfall 8 (non-idempotent seed, cold-start query waterfalls, Supabase pause traps).

### Phase Ordering Rationale

- **Schema & Security First (Phases 1–2):** Establishing PostgreSQL pooling, `Decimal` serializers, WIB date helpers, and `jose` + DAL RBAC upfront eliminates the most expensive serverless and security rework.
- **Physical Material Flow Order (Phases 3–6):** Mirrors the real plant chain (`Supplier DO` → `Weighbridge` → `Raw Material` → `Production IPO & QC` → `Finished Goods Inventory` → `Sales Orders & Expenses`), ensuring every module has real upstream data and enforced foreign-key invariants as soon as it is built.
- **Analytics & Deployment Hardening Last (Phase 7):** Executive charts and full-cycle seed data naturally validate the entire end-to-end chain before Vercel production sign-off.

### Research Flags

Phases likely needing deeper research/validation during planning:
- **Phase 2 (Wilmar Corporate Portal & Workspace Shell):** Needs `/gsd-ui-phase` + `ui-ux-pro-max` design contract (`UI-SPEC.md`) to lock editorial layout proportions, local SVG circular-economy illustrations, and responsive sidebar/table density.
- **Phase 4 (Weighbridge Dual-Auth Ingest & Variance Policy):** Needs careful API contract specification during planning for partial vs. 1:1 DO-to-ticket handling, >15% variance flagging workflow, and void/reversal handling without violating immutability.
- **Phase 5 (Production Batch HPP Overhead Allocation):** Needs explicit planning decision on how `OperationalExpenses` (including K3/APD and KPI incentives) are allocated into `ProductionBatch.hpp_per_unit` (direct batch cost + monthly/per-kg overhead pool vs. direct cost only) so `ADMIN_KEUANGAN` and `DIREKTUR` figures reconcile cleanly.

Phases with standard patterns (skip deep research-phase):
- **Phase 1 (Foundation & Prisma Schema):** Well-documented Next.js 15 + Prisma 6 + Neon/Supabase setup patterns.
- **Phase 3 (Master Data & DO Scheduling):** Standard relational CRUD and role-scoped state machine workflows.
- **Phase 6 (Orders & Expenses):** Standard transactional order deduction and expense ledger CRUD.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | MEDIUM | Verified via `websearch` (`--verified`) against npm, Next.js, Prisma, Neon, Supabase, Tailwind, and Recharts release details; Context7 MCP was unavailable in the research environment. |
| Features | HIGH | Directly grounded in `PROJECT.md` requirements and verified palm-oil EFB composting (45–60% shrinkage), weighbridge anti-fraud, and Wilmar corporate design benchmarks. |
| Architecture | MEDIUM | Core Next.js App Router DAL, Edge `jose`, and Prisma serverless/`$transaction` patterns verified against official docs; domain-specific dual-auth weighbridge and IPO service boundaries synthesized for greenfield build. |
| Pitfalls | MEDIUM-HIGH | Serverless pooling, CVE-2025-29927, RSC `Decimal` serialization, Vercel quotas, and Neon/Supabase free-tier behaviors verified via official docs; domain failure modes derived systematically from system invariants. |

**Overall confidence:** MEDIUM-HIGH

### Gaps to Address

- **Prisma 6 EOL vs. Prisma 7 Trade-off:** `STACK.md` notes Prisma 6 (`^6.19.x`) matches `PROJECT.md`'s `url` + `directUrl` `schema.prisma` convention cleanly, while Prisma 7 (`7.x`) is now current and moves connection config to `prisma.config.ts` + `@prisma/adapter-pg`. Confirm during Phase 1 planning whether to stay pinned on `prisma@6` (recommended for clean v1 alignment) or adopt `prisma@7`.
- **Overhead Allocation Formula for Batch HPP:** Decide during Phase 5 planning whether `ProductionBatches.hpp_per_unit` absorbs only direct batch costs + raw EFB/freight or also includes a configurable Rp/kg overhead/K3/KPI allocation rate from `OperationalExpenses`.
- **DO-to-Weighbridge Cardinality:** Confirm during Phase 3/4 planning whether 1 Delivery Order maps strictly 1:1 to 1 Weighbridge Ticket (`doId @unique` on `WeighbridgeLog`) or allows multiple partial truck trips per DO (`1:N` with explicit "Close DO" action).
- **Primary Cloud Postgres Host Selection:** `STACK.md` and `PITFALLS.md` strongly favor **Neon Free Tier** for zero-maintenance Vercel evaluation (no 7-day inactivity pause), while supporting **Supabase Free Tier** via `?pgbouncer=true` + optional `/api/health` cron keep-alive. Confirm target host before writing final `.env.example` / `README.md` instructions.

## Sources

### Primary (Official Docs & Project Spec — HIGH / MEDIUM-HIGH confidence)
- `c:/SIM Seraya/.planning/PROJECT.md` — System requirements, 7-role RBAC scope, Wilmar visual identity, and explicit exclusions.
- [Next.js Authentication & DAL / Route Handlers Docs](https://nextjs.org/docs/app/guides/authentication) & [CVE-2025-29927 Security Advisory](https://nextjs.org/blog/cve-2025-29927) — Async `cookies()`, Edge `middleware.ts` limits, and defense-in-depth DAL RBAC.
- [Prisma Serverless Vercel Deployment](https://www.prisma.io/docs/orm/prisma-client/deployment/serverless/deploy-to-vercel) & [Prisma Transactions](https://www.prisma.io/docs/orm/prisma-client/queries/transactions) — `DATABASE_URL` + `DIRECT_URL`, `?pgbouncer=true`, `postinstall`, and `Serializable` `$transaction`.
- [Vercel Limits](https://vercel.com/docs/limits), [Neon Auto-Suspend](https://neon.tech/docs/introduction/auto-suspend), [Supabase Connection Pooling](https://supabase.com/docs/guides/platform/migrating-and-upgrading-projects) — Hobby quotas (`4.5 MB` body, `60s` timeout, `1 MB` Edge bundle) and free-tier sleep/pause behaviors.

### Secondary (Package & Domain Research — MEDIUM confidence)
- [STACK.md](file:///c:/SIM%20Seraya/.planning/research/STACK.md) — Verified package versions (`next@15.5.29`, `prisma@6.19.x`, `tailwindcss@4.3.5`, `jose@6.3.0`, `bcryptjs@3.0.3`, `zod@4.6.7`, `recharts@3.11.3` + `react-is@19`, `lucide-react@1.88.0`).
- [FEATURES.md](file:///c:/SIM%20Seraya/.planning/research/FEATURES.md) — Palm oil EFB composting mass balance (45–60% moisture/mass reduction), weighbridge anti-fraud controls, and Wilmar International editorial design structure.
- [ARCHITECTURE.md](file:///c:/SIM%20Seraya/.planning/research/ARCHITECTURE.md) — Modular monolith structure, 7-role capability matrix, and transactional data flows.
- [PITFALLS.md](file:///c:/SIM%20Seraya/.planning/research/PITFALLS.md) — Production failure modes, recovery playbooks, and pitfall-to-phase verification matrix.

---
*Research completed: 2026-12-07*
*Ready for roadmap: yes*
