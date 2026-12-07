# Phase 1: Foundation, Cloud PostgreSQL Schema & Seed - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 1 establishes the Next.js 15 App Router + TypeScript + Tailwind CSS v4 project foundation with Wilmar-inspired design tokens, the 11-table Prisma 6 Cloud PostgreSQL schema (`DATABASE_URL` + `DIRECT_URL`), Vercel-ready build configuration (`postinstall: prisma generate`, `.env.example`), and idempotent Indonesian seed data (`prisma/seed.ts`).

</domain>

<decisions>
## Implementation Decisions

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

</decisions>

<specifics>
## Specific Ideas

- Use `prisma@6` + `@prisma/client@6` with `tsx` for `npx prisma db seed`.
- Include `WEIGHBRIDGE_DEVICE_SECRET` and `JWT_SECRET` in `.env.example`.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within Phase 1 scope.

</deferred>

---

*Phase: 01-foundation-cloud-postgresql-schema-seed*
*Context gathered: 2026-12-07*
