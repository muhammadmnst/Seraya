# Pitfalls Research: PT SERAYA JANGKOS (SIM Produksi & Bisnis)

**Domain:** Fullstack Manufacturing ERP / Circular Economy Agro-Industry (Weighbridge → Production HPP/Shrinkage → Inventory → B2B/B2C Sales) on Next.js App Router + Prisma + Cloud PostgreSQL (Supabase/Neon) + Vercel Free Tier
**Researched:** 2026-12-07
**Confidence:** MEDIUM–HIGH (Stack/runtime pitfalls verified against official Prisma, Next.js, Vercel, Neon, and Supabase documentation; domain accounting/weighbridge pitfalls derived from operational specifications in `PROJECT.md`)

---

## Critical Pitfalls

### Pitfall 1: Serverless Connection Exhaustion & Pooler/Migration Misconfiguration (Supabase/Neon + Prisma)

**What goes wrong:**
In production on Vercel, API Routes and Server Actions spin up concurrent serverless function instances, each opening its own Prisma connection pool. Without pooler tuning, the app hits `FATAL: remaining connection slots are reserved for non-replication superuser roles` or `Timed out fetching a new connection from the connection pool`. Conversely, running `prisma migrate deploy` against the pooled PgBouncer URL hangs or fails on DDL/advisory locks, while missing `postinstall` leaves Vercel serving a stale or missing Prisma Client.

**Why it happens:**
- Developers copy only one `DATABASE_URL` into Vercel and omit `DIRECT_URL`, or point runtime queries to port `5432` (direct) instead of port `6543` (Supabase PgBouncer) / Neon pooled endpoint.
- Default Prisma pool size per instance opens multiple connections per Lambda instead of `connection_limit=1`.
- Next.js dev HMR recreates `new PrismaClient()` on every file save when no `globalThis` singleton is used.
- Vercel dependency caching skips `prisma generate` unless `"postinstall": "prisma generate"` is present in `package.json`.

**How to avoid:**
1. Configure **both** `url = env("DATABASE_URL")` and `directUrl = env("DIRECT_URL")` in `prisma/schema.prisma`.
   - `DATABASE_URL` (Supabase): `postgresql://postgres.[ref]:[pw]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1&pool_timeout=15`
   - `DATABASE_URL` (Neon): use the `-pooler` hostname with `?sslmode=require&connection_limit=1` (and `connect_timeout=15` to absorb Neon's scale-to-zero wake-up).
   - `DIRECT_URL`: direct port `5432` endpoint, used strictly for `prisma migrate` and `prisma db seed`.
2. Enforce the `globalThis` Prisma singleton in `src/lib/prisma.ts` (including in production warm containers).
3. Add `"postinstall": "prisma generate"` to `package.json` and document both URLs in `.env.example`.

**Warning signs:**
- Works locally on `npm run dev` (after a few saves throws `Too many clients`), then fails under concurrent requests on Vercel Preview.
- `P1001` / `P2024` Prisma timeout errors after 5+ minutes of idle time (Neon compute cold wake) or 500 errors on `/api/*` after 7 days idle (Supabase Free Tier auto-pause).
- `prepared statement "s0" already exists` error in logs (`?pgbouncer=true` is missing on Supabase transaction pooler).

**Phase to address:**
Phase 1 (Project Foundation, Database Schema & Deployment Setup)

---

### Pitfall 2: Edge Runtime Crypto Crashes & Middleware-Only Authorization Bypass

**What goes wrong:**
1. Importing `jsonwebtoken` or native `bcrypt` into `middleware.ts` (or modules imported by it) causes Vercel build/runtime failure: `The Edge Runtime does not support Node.js 'crypto' module`, or breaches the **1 MB Vercel Hobby Edge bundle limit** if Prisma is pulled into middleware.
2. Relying solely on `middleware.ts` for RBAC leaves Server Actions, Route Handlers, and Server Components exposed to direct POST/fetch invocation and middleware-header bypasses (historically exemplified by Next.js **CVE-2025-29927** via `x-middleware-subrequest`).

**Why it happens:**
- `PROJECT.md` mentions `jose`/`jsonwebtoken` + `bcryptjs`; developers instinctively use `jsonwebtoken` everywhere or run `prisma.user.findUnique` inside `middleware.ts` to verify roles.
- Developers assume that hiding a button in the UI or guarding `/dashboard/*` in `middleware.ts` protects underlying Server Actions (`'use server'`) and `/api/*` routes.

**How to avoid:**
1. **Strict runtime separation:**
   - Use **`jose`** (`SignJWT`, `jwtVerify` via Web Crypto API) exclusively for JWT signing/verification so tokens are verifiable in both Edge Middleware and Node.js Route Handlers/DAL. Never import `jsonwebtoken` or `prisma` into `middleware.ts`.
   - Use **`bcryptjs`** strictly inside Node.js login/user-management Route Handlers or Server Actions — never in Edge Middleware.
   - Validate `process.env.JWT_SECRET` (fail fast if missing or `< 32` chars; never fall back to a hardcoded default string in production).
2. **Defense-in-Depth Data Access Layer (DAL):**
   - Create `src/lib/dal.ts` marked with `import 'server-only'`.
   - In Next.js 15, always `await cookies()` inside `verifySession()` wrapped in React `cache()`.
   - Create `requireRole(allowedRoles: UserRole[])` and invoke it at the top of **every** Server Component page, **every** `'use server'` Server Action, and **every** `/api/*` Route Handler. Treat `middleware.ts` purely as an optimistic UX redirect layer.
3. **Next.js patch floor:** Pin Next.js to patched versions (`>=14.2.25` or `>=15.2.3`) to eliminate CVE-2025-29927 exposure.
4. **Cookie flags:** Set `httpOnly: true`, `sameSite: 'lax'`, `path: '/'`, and `secure: process.env.NODE_ENV === 'production'` (so HTTP `localhost` works in dev while HTTPS production enforces secure cookies).

**Warning signs:**
- Edge middleware bundle size warnings during `next build` or `Cannot resolve 'crypto'` / `node-pre-gyp` errors.
- `curl -X POST http://localhost:3000/api/orders` without a cookie or with a `SUPPLIER` cookie succeeds when it should return `401`/`403`.
- Server Actions that accept `userId` or `supplierId` from the client form payload instead of reading `session.userId` from the verified cookie.

**Phase to address:**
Phase 1 (Authentication, Session Cookie & 7-Role RBAC Foundation) — and verified in every subsequent feature phase.

---

### Pitfall 3: Non-Idempotent Weighbridge Ingestion & Manual Weight Integrity Bypass

**What goes wrong:**
1. A weighbridge bridge script or simulator retries `POST /api/weighbridge/ingest` on a slow network or Vercel cold start, inserting **duplicate `WeighbridgeLogs`**, **duplicate `RawMaterialInputs`**, and **double-crediting raw jangkos inventory** for the same truck arrival.
2. Leaving a manual "Edit Berat Netto" input in the admin form or `RawMaterialInputs` API violates the core business rule (*"berat bahan baku pada RawMaterialInputs harus bersumber otomatis dari WeighbridgeLogs, bukan input manual admin"*), enabling shrinkage manipulation and supplier disputes.
3. The dual authentication requirement (external `X-Device-Secret` / `Authorization: Bearer <API_KEY>` vs internal authenticated operator cookie for the web simulator) either leaks the device secret to `NEXT_PUBLIC_*` client code or lets unauthenticated requests spoof weighbridge logs.

**Why it happens:**
- Developers implement `/api/weighbridge/ingest` as a simple `prisma.weighbridgeLog.create(...)` without an idempotency key (`ticket_no` / `external_ref_id`) or `gross_weight_kg > tare_weight_kg` physical validation.
- For quick testing, developers add a manual `net_weight_kg` input field to `RawMaterialInputs` or expose `NEXT_PUBLIC_WEIGHBRIDGE_SECRET` to the simulator UI in the browser.

**How to avoid:**
1. **Database-enforced idempotency:** Add a `@unique` constraint on `WeighbridgeLogs.ticket_no` (and/or `idempotency_key`). Wrap ingestion in an interactive `prisma.$transaction`:
   - If `ticket_no` already exists, return `200 OK` (or `409 Conflict` with the existing log payload) without creating a second `RawMaterialInput` or `InventoryMovement`.
2. **Server-side weight calculation & invariants:**
   - Reject client-supplied `net_weight_kg`; always compute `net_weight_kg = gross_weight_kg - tare_weight_kg` on the server via Zod + `Decimal`.
   - Enforce `gross_weight_kg > tare_weight_kg > 0` and reasonable upper bounds (e.g., reject negative or zero net weight).
   - Remove all UI inputs and API parameters that allow creating or directly editing `RawMaterialInputs.weight_kg` outside the weighbridge transaction. If a weighing error occurs in real life, model it as a voided/reversed log with audit trail (`voided_by`, `void_reason`), never silent overwrite.
3. **Separate dual-auth paths cleanly:**
   - Hardware/bridge path: verify `X-Device-Secret` against server-only `process.env.WEIGHBRIDGE_API_KEY` using `crypto.timingSafeEqual` (Node runtime). Never prefix it with `NEXT_PUBLIC_`.
   - Simulator path: verify internal HTTP-only JWT cookie + `requireRole(['DIREKTUR', 'KEPALA_PRODUKSI', 'PETUGAS_GUDANG'])` and tag the log with `source: 'SIMULATOR'` vs `'DEVICE'` for full auditability.

**Warning signs:**
- `NEXT_PUBLIC_WEIGHBRIDGE_*` appearing anywhere in `.env.example` or client components.
- Clicking "Simulasikan Timbang" twice quickly creates two `RawMaterialInputs` rows for one DO.
- `RawMaterialInputs` table allows `UPDATE` on `net_weight_kg` or creation without a `weighbridge_log_id` foreign key (`@unique`).

**Phase to address:**
Phase 3 (Weighbridge Ingestion, Simulator & Raw Material Traceability)

---

### Pitfall 4: Inventory Stock Race Conditions, Negative Balances, & Ledger Drift

**What goes wrong:**
Concurrent production batch completions, raw material consumptions, or B2B/B2C order confirmations execute a read-then-write in JavaScript (`const stock = ...; if (stock < qty) throw; update({ stock: stock - qty })`). Two simultaneous requests both read `1000 kg`, both pass the check, and write inconsistent balances — resulting in negative stock, phantom inventory, or `stock_kg` out of sync with `SUM(InventoryMovements)`.

**Why it happens:**
- Serverless functions handle concurrent requests in parallel across separate Node processes, so JS-level locks do nothing.
- Developers store a mutable `current_stock` column on `Products` / `RawMaterials` and update it separately from `InventoryMovements`, or run `await fetch(...)` / slow logic inside `prisma.$transaction`, hitting PgBouncer/Prisma 5s interactive transaction timeouts.

**How to avoid:**
1. **Atomic conditional updates inside `prisma.$transaction`:**
   For any stock deduction (raw jangkos consumed into a `ProductionBatch`, or finished goods deducted by an `Order`), use an atomic guard:
   ```ts
   const updated = await tx.product.updateMany({
     where: { id: productId, stock_kg: { gte: qtyDecimal } },
     data: { stock_kg: { decrement: qtyDecimal } },
   });
   if (updated.count === 0) {
     throw new Error('Stok tidak mencukupi');
   }
   await tx.inventoryMovement.create({ ... });
   ```
2. **Single-transaction ledger invariant:** Every change to raw material or finished product stock **must** insert an immutable `InventoryMovements` record (`IN`, `OUT_PRODUCTION`, `OUT_SALES`, `ADJUSTMENT`) in the exact same `$transaction` as the balance update. Never expose an endpoint that mutates `stock_kg` without a corresponding `InventoryMovements` row.
3. **Keep `$transaction` purely DB-bound:** Never perform external HTTP requests, email calls, or heavy computations inside `prisma.$transaction(async (tx) => ...)`. Set explicit `timeout` only where justified (default 5000ms is plenty for indexed queries).

**Warning signs:**
- `stock_kg` in `Products` diverges from `SUM(qty_in - qty_out)` in `InventoryMovements`.
- Order cancellation or batch rejection leaves orphaned stock deductions.
- `Transaction API error: Transaction already closed` in logs under load.

**Phase to address:**
Phase 4 (Production Batches & Raw Material Consumption) and Phase 5 (Inventory Ledger & B2B/B2C Sales Orders)

---

### Pitfall 5: Numeric Precision Errors, Prisma `Decimal` Serialization Crashes, & Mutable HPP History

**What goes wrong:**
1. Passing Prisma models containing `Decimal` (`price_per_kg`, `net_weight_kg`, `shrinkage_pct`, `hpp_per_unit`) or `Date` directly from Server Components to Client Components throws: `Only plain objects can be passed to Client Components from Server Components. Decimal objects are not supported.`
2. Converting Prisma `Decimal` to native JS `number` early causes IEEE-754 rounding drift on Rupiah totals, kg weights, and `shrinkage_pct` (`(input - output) / input * 100`), creating 1–2 Rp/kg discrepancies across ledgers.
3. Calculating `HPP/unit` dynamically on the fly from *today's* supplier price or *today's* operational expenses retroactively mutates historical batch HPP and past order gross margins whenever a supplier tariff or expense changes next month.

**Why it happens:**
- PostgreSQL `NUMERIC`/`DECIMAL` maps to `Prisma.Decimal` (`decimal.js` class instance), which Next.js RSC flight serializer rejects.
- Developers don't distinguish between **reference master prices** (`Suppliers.price_per_kg`, `Products.selling_price`) and **transactional cost snapshots** (`RawMaterialInputs.unit_price_snapshot`, `ProductionBatches.hpp_per_unit`, `OrderItems.unit_price_snapshot`, `OrderItems.hpp_snapshot`).

**How to avoid:**
1. **Explicit PostgreSQL precision in `schema.prisma`:**
   - Rupiah currency: `Decimal @db.Decimal(15, 2)` (or integer Rupiah `BigInt`/`Decimal(15,0)` if sub-Rupiah is unused — `Decimal(15, 2)` safely handles `hpp_per_unit` fractions like `Rp 1.245,50/kg`).
   - Weights (`kg`): `Decimal @db.Decimal(12, 3)` (gram-level precision up to 999,999,999.999 kg).
   - Percentages (`shrinkage_pct`, `yield_pct`): `Decimal @db.Decimal(5, 2)`.
2. **DTO Mapper Layer (`src/lib/serializers.ts`):** Convert every `Prisma.Decimal` to `.toString()` (or `Number()` strictly at the display boundary for charts) and `Date` to `.toISOString()` before passing props to Client Components or returning `NextResponse.json`. Use `Prisma.Decimal` arithmetic (`.plus`, `.minus`, `.mul`, `.div`) for all HPP/shrinkage/total calculations on the server.
3. **Immutable financial snapshots:**
   - On `RawMaterialInputs` creation: snapshot `unit_price_rp` and `transport_cost_rp` from the `Supplier` record at the moment of weighing.
   - On `ProductionBatches` completion: compute and **persist** `shrinkage_pct`, `yield_pct`, `raw_material_cost_rp`, `allocated_overhead_rp`, and `hpp_per_unit_rp` onto the batch row. Guard division-by-zero (`input_kg <= 0` or `output_kg <= 0`) before saving.
   - On `Orders` creation: snapshot `unit_price_rp` and `hpp_snapshot_rp` from the `Product` / batch costing at order creation.

**Warning signs:**
- Runtime RSC error `Decimal objects are not supported` when opening a dashboard or table page.
- Changing a supplier's `price_per_kg` changes last month's Executive Dashboard HPP KPI.
- `NaN` or `Infinity` stored in `shrinkage_pct` when a draft batch has `0 kg` output before completion.

**Phase to address:**
Phase 1 (Schema column types & DTO serializer utilities), Phase 3 (Input cost snapshot), Phase 4 (HPP/shrinkage snapshot), Phase 5 (Order price/margin snapshot)

---

### Pitfall 6: Supplier Portal IDOR, Quota Over-Run, & DO-to-Weighbridge Mismatch

**What goes wrong:**
1. A logged-in `SUPPLIER` user modifies a URL or query parameter (e.g., `/api/delivery-orders/[id]` or `/supplier/do?id=...`) and reads or reschedules another PKS supplier's DO, pricing, or weighbridge ticket (Insecure Direct Object Reference / IDOR).
2. A supplier submits multiple DOs whose sum exceeds their `monthly_quota_kg`, or the weighbridge accepts a truck without checking if its DO is `APPROVED`/`SCHEDULED` (or allows `net_weight_kg` 300% higher than `estimated_kg` without warning).

**Why it happens:**
- RBAC checks only verify `role === 'SUPPLIER'` without scoping the Prisma `where` clause to `supplierId: session.supplierId`.
- Quota checking only checks individual DO quantity instead of aggregating current-month `PENDING` + `APPROVED` + `COMPLETED` DOs for that supplier.

**How to avoid:**
1. **Row-level tenant scoping for `SUPPLIER`:** Every query/mutation callable by `SUPPLIER` must derive `supplierId` strictly from `session.supplierId` (stored on `User` FK to `Suppliers`), never from request body/query params, and assert `existingDo.supplierId === session.supplierId` before returning or mutating.
2. **Monthly quota & slot validation:** Inside DO submission/approval, query `SUM(estimated_kg)` (or actual `net_weight_kg` for completed DOs) for the target calendar month (`Asia/Jakarta` WIB boundaries) and warn/block if `monthly_quota_kg` is exceeded.
3. **DO-Weighbridge variance policy:** Require `do_id` (or explicit `UNSCHEDULED` flag by authorized warehouse staff) on weighbridge ingest; automatically flag records where `|net_weight_kg - estimated_kg| / estimated_kg > tolerance` (e.g., `> 15%`) for `KEPALA_PRODUKSI` / `ADMIN_KEUANGAN` review rather than silently failing or silently ignoring.

**Warning signs:**
- Supplier API endpoints take `supplierId` in `req.json()`.
- A supplier can view `/api/weighbridge/logs` for other suppliers.
- DO status stays `APPROVED` even after the truck has already weighed in and generated `RawMaterialInputs`.

**Phase to address:**
Phase 2 (Supplier Portal & DO Scheduling) and Phase 3 (DO-to-Weighbridge Linking)

---

### Pitfall 7: Recharts SSR Failures & WIB (`Asia/Jakarta`) / `id-ID` Hydration Mismatches

**What goes wrong:**
1. Rendering Recharts `<ResponsiveContainer>` directly inside Server Components or SSR-rendered Client Components logs `The width(-1) and height(-1) of chart should be greater than 0` or triggers React hydration mismatches.
2. Formatting Rupiah (`Intl.NumberFormat('id-ID')`) or dates (`toLocaleDateString('id-ID')`) without explicit `timeZone: 'Asia/Jakarta'` produces UTC dates on Vercel (`"7 Des 2026"` vs `"8 Des 2026"` after 17:00 UTC / 00:00 WIB) or differing number/currency whitespace between Node ICU and browser ICU, causing React Hydration Error #418/#425.

**Why it happens:**
- Vercel serverless functions run in `UTC` timezone, whereas PT SERAYA JANGKOS operates in Indonesia (`WIB` / `Asia/Jakarta`).
- Recharts requires browser DOM measurement (`ResizeObserver` / `getBoundingClientRect`), which does not exist during SSR.

**How to avoid:**
1. **Dynamic client-only wrapper for Recharts:** Load Recharts components via `next/dynamic(..., { ssr: false })` or guard with an `isMounted` state + fixed-height skeleton container (`h-[320px] w-full`) matching the final chart height to prevent CLS.
2. **Deterministic Indonesian formatting helpers (`src/lib/format.ts`):**
   - Always specify explicit locale & timezone:
     ```ts
     export const formatWIB = (iso: string | Date) =>
       new Intl.DateTimeFormat('id-ID', {
         dateStyle: 'medium',
         timeStyle: 'short',
         timeZone: 'Asia/Jakarta',
       }).format(typeof iso === 'string' ? new Date(iso) : iso);
     ```
   - For Rupiah formatting, use a deterministic formatter (`id-ID`, `currency: 'IDR'`, `maximumFractionDigits: 0` or `2` consistently) and test SSR HTML against client render.
3. **Month/day boundary queries in WIB:** When computing "Today's Weighbridge Intake" or "Monthly Supplier Quota" on the server, compute start/end of day/month in `Asia/Jakarta` (`UTC+7`), not server-local UTC midnight.
4. **Tabular numerals:** Apply Tailwind `tabular-nums` (`font-variant-numeric: tabular-nums`) on all numeric table cells (Rupiah, kg, %, HPP) as specified in `PROJECT.md`.

**Warning signs:**
- Browser console shows `Hydration failed because the server rendered text didn't match the client` around 00:00–07:00 WIB.
- Charts flash empty or print `width(-1)` warnings in console on initial load.
- Weighbridge records weighed at `00:30 WIB` appear under "yesterday's" KPI on Vercel.

**Phase to address:**
Phase 1 (Shared `format.ts` utilities) and Phase 6 (Executive Dashboard & Recharts UI)

---

### Pitfall 8: Vercel Free Tier Cold-Start/Timeouts, Supabase 7-Day Pause, & Demo Seed Leakage

**What goes wrong:**
1. **Supabase Free Tier pauses after 7 days of inactivity:** If evaluators or stakeholders open the deployed Vercel URL after a week of idle time, every login and public catalog DB query fails until someone manually logs into Supabase and clicks "Restore project" (takes 2–5 minutes).
2. **Neon Free Tier 5-min auto-suspend vs short query timeouts:** Neon wakes automatically in ~300ms–2s, which is great, *unless* the first login/dashboard call chains 6 sequential Prisma queries or hits an aggressive `connect_timeout=2`, causing intermittent `504` / connection failures on first click.
3. **One-click Demo Login in production:** `PROJECT.md` requires *"Form Login terintegrasi lengkap dengan one-click demo fill"*. Leaving hardcoded weak demo passwords (`password123`) active in production without clear demo-mode gating or prominent environment toggle creates a credential risk if the app later transitions from academic/showcase deployment to real PT SERAYA JANGKOS plant operations.

**Why it happens:**
- Teams pick Supabase Free Tier without knowing the 7-day pause policy, or test only while actively developing.
- Teams hardcode demo fill buttons in `LoginForm.tsx` without an `ENABLE_DEMO_LOGIN` flag or `seed.ts` idempotency.

**How to avoid:**
1. **Database provider recommendation:** Prefer **Neon Free Tier** for zero-maintenance Vercel demos (auto-suspends after 5 min, auto-wakes in <1s without manual dashboard intervention). If using **Supabase Free Tier**, include a lightweight scheduled GitHub Action / Vercel Cron (`/api/health` performing `SELECT 1` every 3 days) and document this clearly in `README.md`.
2. **Parallelize server queries & add `/api/health`:** Use `Promise.all(...)` in Dashboard Server Components instead of serial `await` waterfalls, keeping total response well below Vercel's function timeout even on a Neon cold wake.
3. **Non-destructive idempotent seeding & demo-mode flag:**
   - Write `prisma/seed.ts` using `upsert` so re-running it never duplicates data or crashes on unique constraints.
   - Gate one-click demo fill credentials behind `NEXT_PUBLIC_DEMO_MODE=true` (enabled in `.env.example` for evaluation, easily turned off via `false` for real plant production).

**Warning signs:**
- Deployed demo stops working every Monday morning after a quiet weekend (Supabase pause).
- Re-running `npx prisma db seed` fails with `Unique constraint failed`.
- No way to disable demo login buttons without editing React source code.

**Phase to address:**
Phase 1 (Database & Healthcheck Setup) and Phase 6 (Idempotent Seed Data, README & Vercel Deployment Hardening)

---

## Technical Debt Patterns

Shortcuts that seem reasonable during greenfield build but create compounding bugs later.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Using `Float` instead of `Decimal` in `schema.prisma` | Avoids `.toString()` DTO serialization in Next.js | Rupiah/kg rounding errors, failed financial reconciliation | **Never** for currency, weights, shrinkage, or HPP |
| Protecting routes only in `middleware.ts` | Fast to write once | CVE-2025-29927 style bypass; Server Actions & `/api/*` left open | **Never** — always enforce `requireRole()` in DAL/Actions |
| Calculating `HPP` dynamically from current prices | Fewer columns on `ProductionBatches` | Historical profit margins silently rewrite when prices change | **Never** — snapshot cost & HPP at batch completion |
| Updating `stock_kg` without `InventoryMovements` | Simpler mutations | Impossible to audit stock discrepancies or reverse errors | **Never** — mutate stock + ledger in one `$transaction` |
| Using `upsert` / `create` without `ticket_no` uniqueness | Faster weighbridge prototype | Duplicate weighbridge tickets on retry corrupt raw material totals | **Never** — unique `ticket_no` is 1 line in schema |
| Client-side filtering of all DOs/Orders without pagination | Quick table rendering | Slows down and breaches Vercel response sizes at >2k rows | **MVP only** if capped with `take: 100`, add cursor/page pagination in v1.1 |

---

## Integration Gotchas

Common mistakes when connecting the external/platform services in this stack.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| **Supabase PgBouncer** | Using port `5432` in `DATABASE_URL` or forgetting `?pgbouncer=true&connection_limit=1` | Port `6543` + `?pgbouncer=true&connection_limit=1` for `DATABASE_URL`; port `5432` for `DIRECT_URL` |
| **Neon Serverless Postgres** | Using the direct endpoint for Vercel runtime, or short `connect_timeout` during cold wake | Use Neon `-pooler` URL with `?sslmode=require&connection_limit=1&connect_timeout=15` |
| **Vercel Build Pipeline** | Relying on `npx prisma generate` locally only; Vercel caches `node_modules` | Add `"postinstall": "prisma generate"` in `package.json`; never commit generated client binaries with wrong OS target |
| **Weighbridge Bridge / Simulator** | Exposing device API key in `NEXT_PUBLIC_API_KEY` or allowing manual `net_weight_kg` input | Keep `WEIGHBRIDGE_API_KEY` server-only (`X-Device-Secret`); support internal operator session for simulator; always compute `gross - tare` server-side |
| **Next.js 15 `cookies()`** | Calling `cookies().get(...)` synchronously as in Next.js 14 | Always `const cookieStore = await cookies()` inside `src/lib/dal.ts` |
| **Local Assets (SVG/Images)** | Linking external Wilmar/stock image URLs that 403/hotlink-break | Embed local SVGs/static assets in `public/images/` or inline TSX SVG components per `PROJECT.md` |

---

## Performance Traps

Patterns that work with 10 seeded rows but degrade or break on Vercel Free Tier as plant operations grow.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| **Serial `await` waterfalls in Executive Dashboard** | Dashboard takes 4–8s on Neon cold wake, hitting Hobby limits | Group independent KPI/chart queries in `Promise.all([...])` and use PostgreSQL `aggregate`/`groupBy` instead of loading all rows into JS | >500 batches/orders or cold DB wake |
| **Computing stock totals via full-table `SUM()` on every request** | Slow product/raw-material listings and order validation | Maintain `stock_kg` atomically on `Products`/`RawMaterials` *alongside* immutable `InventoryMovements` ledger, indexed by `(itemId, createdAt)` | >5,000 `InventoryMovements` |
| **Missing DB indexes on FK & filter columns** | Full sequential scans on DO status, supplier history, and date-range charts | Add `@@index([supplierId, status])`, `@@index([createdAt])`, `@@index([batchStatus])` in `schema.prisma` | >10,000 rows |
| **Running `bcryptjs` on every authenticated request** | High CPU & 100ms+ lag per request | Run `bcryptjs.compare` **only** at `/api/auth/login` (with cost factor `10`); verify subsequent requests via stateless `jose` HMAC/JWT (~0.2ms) | Immediate under concurrent users |
| **Unbounded `Recharts` time-series points** | Browser freezes rendering thousands of SVG nodes | Aggregate charts by day/week/month in SQL (`DATE_TRUNC` / grouped DTO) before sending to client | >365 daily points |

---

## Security Mistakes

Domain-specific security risks beyond generic OWASP web hygiene.

| Mistake | Risk | Prevention |
|---------|------|------------|
| **Supplier IDOR on DO & Weighbridge endpoints** | Rival PKS supplier views confidential pricing (`price_per_kg`), quotas, or reschedules competitor DOs | Scope all `SUPPLIER` queries by `session.supplierId` from verified JWT/DB lookup; reject client-supplied `supplierId` |
| **Client-trusted financial fields (`unit_price`, `hpp`, `total_rp`)** | `PEMASARAN` or tampered POST payload submits `Rp 1` price or negative order quantity | Validate quantities `> 0` with Zod; always look up authoritative `selling_price` from `Products` on the server |
| **Trusting `role` in stale JWT after user deactivation/demotion** | Terminated `PETUGAS_GUDANG` keeps access until JWT expires | Keep JWT expiry short (e.g., 8h shift or 24h) AND verify `user.isActive` + `user.role` via cached DAL DB lookup on sensitive mutations (`weighbridge`, `orders`, `expenses`, `users`) |
| **Leaking internal `WEIGHBRIDGE_API_KEY` to simulator UI** | Anyone inspecting browser JS bundle can forge arbitrary weighbridge deliveries | Simulator calls `/api/weighbridge/ingest` authenticated by operator HTTP-only cookie (`PETUGAS_GUDANG` / `KEPALA_PRODUKSI` / `DIREKTUR`), never by `NEXT_PUBLIC_*` key |
| **Unprotected `OperationalExpenses` / `KPI` visibility** | `SUPPLIER` or junior operator views executive profit margins, salaries, or K3/APD incentive payouts | Enforce strict 7-role matrix in DAL: `ADMIN_KEUANGAN` & `DIREKTUR` for expenses/margins; `SUPPLIER` restricted strictly to own DOs & own weighbridge tickets |

---

## UX Pitfalls

Domain-specific usability mistakes for Indonesian palm-oil / agro-manufacturing & Wilmar-style corporate UX.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| **Unaligned numbers in tables & KPIs** | Weighbridge `kg`, `shrinkage_pct`, and `Rp` columns visually jump, making audit scanning error-prone | Apply `tabular-nums` + right-aligned numeric columns + consistent decimal places (`0` or `2` for Rp, `1–2` for kg/%) |
| **Generic English error/validation messages** | Plant & warehouse operators struggle with `"Required"` or `"Prisma P2002"` errors | Map all Zod & domain errors (insufficient stock, duplicate ticket, quota exceeded) to clear Bahasa Indonesia messages |
| **Confusing DO estimate vs actual weighbridge weight** | Admin/Supplier thinks `estimated_kg` is billed weight | Visually distinguish *Estimasi DO* vs *Berat Netto Aktual (Timbangan)* with badge status and variance `%` |
| **Lost form state on slow field connection** | Field staff or suppliers lose DO / QC checklist entries on mobile 4G | Disable submit button with loading indicator during Server Action/fetch (`useFormStatus` / `isPending`), show toast feedback, preserve form inputs on error |
| **Cluttered / flashy SaaS dashboard gradients** | Breaks authoritative Wilmar International corporate identity | Stick strictly to `#0F4C3A` primary, `#52796F` secondary, `#B45309` accent, crisp `#E2E8F0` borders, generous whitespace, and clear editorial hierarchy |

---

## "Looks Done But Isn't" Checklist

Verify these hidden failure modes before marking any phase complete:

- [ ] **Serverless Prisma Build:** `npm run build` succeeds in a clean environment with `postinstall: prisma generate`, and `.env.example` documents `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `WEIGHBRIDGE_API_KEY`, and `NEXT_PUBLIC_DEMO_MODE`.
- [ ] **Middleware vs DAL RBAC:** Calling every protected Server Action and `/api/*` route directly via `curl` with no cookie returns `401`, and with the wrong role cookie (e.g., `SUPPLIER` calling `/api/production` or `/api/expenses`) returns `403`.
- [ ] **Weighbridge Single Source of Truth:** There is zero UI field or API endpoint allowing manual override of `RawMaterialInputs.net_weight_kg`; sending the same `ticket_no` twice to `POST /api/weighbridge/ingest` is idempotent.
- [ ] **Atomic Inventory Consistency:** Firing 2 concurrent order requests for the last `500 kg` of Kompos results in 1 success and 1 `Stok tidak mencukupi` error — never negative stock or mismatched `InventoryMovements`.
- [ ] **Decimal & Timezone Integrity:** Passing Prisma `Decimal` results to Client Components throws zero RSC serialization errors; timestamps at `00:30 WIB` categorize into the correct Indonesian calendar day.
- [ ] **Production Cold-Start & Health:** Public landing page loads without DB dependency (or degrades gracefully), Recharts renders cleanly on mobile & desktop without console hydration warnings, and `/api/health` verifies live DB connectivity.

---

## Recovery Strategies

When a pitfall triggers despite prevention, how to recover safely without corrupting accounting/traceability data.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| **Duplicate weighbridge ticket ingested** | LOW–MEDIUM | Mark duplicate `WeighbridgeLogs` row `VOIDED`, insert reversing `InventoryMovements` (`ADJUSTMENT` `-net_weight_kg`) in `$transaction`, add `@unique` migration on `ticket_no` |
| **Stock drift (`stock_kg` ≠ `SUM(InventoryMovements)`)** | MEDIUM | Run an admin reconciliation script inside `$transaction` comparing `SUM(movements)` per item, log an explicit `AUDIT_RECONCILIATION` movement for any variance, and deploy atomic `updateMany` guard |
| **Supabase Free Tier paused mid-demo** | LOW | Restore project from Supabase dashboard (2–5 min), add `/api/health` 3-day cron ping or migrate `DATABASE_URL`/`DIRECT_URL` to Neon Free Tier |
| **Historical HPP overwritten by price edit** | HIGH | If snapshots weren't saved, reconstruct historical unit costs from `WeighbridgeLogs` + `RawMaterialInputs` dates via backfill script and deploy immutable snapshot columns |
| **Middleware bypass discovered** | MEDIUM | Upgrade Next.js to patched release immediately, audit all Server Actions & Route Handlers to verify `requireRole()` in DAL, rotate `JWT_SECRET` to invalidate sessions |

---

## Pitfall-to-Phase Mapping

How roadmap phases should prevent and verify each pitfall (map phase numbers to the finalized `ROADMAP.md`).

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| **P1: Connection Exhaustion & Pooler/Migration Config** | Phase 1: Foundation & DB Schema | `prisma migrate deploy` uses `DIRECT_URL`; runtime uses pooled `DATABASE_URL` (`connection_limit=1`); concurrent load smoke test passes with zero `P2024`/PgBouncer errors |
| **P2: Edge Runtime Crypto & Middleware-Only RBAC** | Phase 1: Auth (`jose`/`bcryptjs`) & 7-Role DAL | `next build` passes with Edge Middleware `<1 MB`; `curl` tests against `/api/*` and Server Actions verify `401`/`403` enforcement across all 7 roles |
| **P3: Non-Idempotent Weighbridge & Manual Weight Bypass** | Phase 3: Weighbridge & Raw Material Intake | Duplicate `ticket_no` POST returns idempotent response without double stock; server rejects `net_weight_kg` overrides and missing/invalid `X-Device-Secret` |
| **P4: Inventory Race Conditions & Ledger Drift** | Phase 4 (Production) & Phase 5 (Inventory/Sales) | Concurrent deduction test leaves `stock_kg >= 0` and `stock_kg === SUM(InventoryMovements)` |
| **P5: Decimal Serialization & Mutable HPP Snapshots** | Phase 1 (Types/Serializers), Phase 4 (HPP), Phase 5 (Orders) | Zero RSC `Decimal` serialization errors; changing a supplier's `price_per_kg` does not alter existing completed `ProductionBatches.hpp_per_unit` |
| **P6: Supplier IDOR, Quota Over-Run & DO Variance** | Phase 2 (Supplier Portal & DO) & Phase 3 (Weighbridge) | Supplier A cannot read/edit Supplier B's DOs; monthly quota aggregation and >15% weight variance flags trigger accurately |
| **P7: Recharts SSR & WIB / `id-ID` Hydration Mismatches** | Phase 1 (`format.ts`) & Phase 6 (Executive Dashboard) | Zero React hydration warnings in browser console under UTC server + `Asia/Jakarta` client; all numbers render with `tabular-nums` |
| **P8: Free-Tier Pause, Cold Start & Demo Mode Leakage** | Phase 1 (Health/DB Choice) & Phase 6 (Seed & Vercel Deploy) | `npx prisma db seed` is idempotent on repeat runs; `/api/health` returns `200`; `NEXT_PUBLIC_DEMO_MODE=false` hides one-click demo fill |

---

## Sources

- **Prisma Documentation — Connection Management & Vercel Serverless (`pgbouncer=true`, `connection_limit=1`, `DIRECT_URL`, `postinstall`):** https://www.prisma.io/docs/orm/prisma-client/deployment/serverless/deploy-to-vercel *(Official Docs — cross-verified)*
- **Prisma Documentation — Interactive Transactions (`$transaction`) & Atomic Operations:** https://www.prisma.io/docs/orm/prisma-client/queries/transactions *(Official Docs — cross-verified)*
- **Next.js 15 Documentation — Async Request APIs (`await cookies()`), Edge Middleware, & Data Security / DAL:** https://nextjs.org/docs/app/building-your-application/authentication *(Official Docs — cross-verified)*
- **Next.js Security Advisory CVE-2025-29927 (Middleware Authorization Bypass):** https://nextjs.org/blog/cve-2025-29927 *(Official Advisory — cross-verified)*
- **Vercel Limits (Hobby Function Bundle Size & Edge 1 MB Limit):** https://vercel.com/docs/limits *(Official Docs — cross-verified)*
- **Supabase & Neon Free-Tier Behavior (7-Day Pause vs 5-Min Scale-to-Zero):** https://supabase.com/docs/guides/platform/migrating-and-upgrading-projects / https://neon.tech/docs/introduction/auto-suspend *(Official Docs — cross-verified)*
- **Project Specification:** `c:/SIM Seraya/.planning/PROJECT.md`

---
*Pitfalls research for: PT SERAYA JANGKOS — SIM Produksi & Bisnis (Next.js App Router + Prisma + Cloud PostgreSQL + Vercel Free Tier)*
*Researched: 2026-12-07*
