# Stack Research

**Domain:** Agribusiness Waste-to-Value Circular Economy Manufacturing & B2B/B2C ERP/SIM (PT SERAYA JANGKOS) on Next.js App Router + Prisma + Cloud PostgreSQL + Vercel Free Tier
**Researched:** 2026-12-07
**Confidence:** MEDIUM (verified across official docs summaries and npm/GitHub release search results via `websearch` `--verified` per `classify-confidence`; Context7 MCP was unavailable in this subagent environment)

---

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended | Confidence |
|------------|---------|---------|-----------------|------------|
| **Next.js (App Router)** | `^15.5.29` (`next@15`) | Fullstack React framework (RSC, Server Actions, Route Handlers `app/api/...`, `middleware.ts`) | Matches `.planning/PROJECT.md` constraint (`Next.js 14/15`) while delivering first-class React 19 support, uncached `fetch` defaults (preventing stale ERP/inventory reads), stable Turbopack dev server, and preserved `middleware.ts` convention (whereas Next.js `16.4.6` renames `middleware.ts` to `proxy.ts`). `15.5.x` also stabilizes Node.js runtime support in middleware alongside Edge Runtime. | MEDIUM |
| **React & React DOM** | `^19.0.0` (`react@19`, `react-dom@19`) | UI rendering runtime & Server Components / Actions (`useActionState`, `useFormStatus`) | Native runtime paired with Next.js 15; unlocks React Server Components for zero-bundle-cost ERP tables and native Actions for DO/Order/Production forms. | MEDIUM |
| **TypeScript** | `>=5.5.0` (e.g. `^5.7.0`) | End-to-end static typing across Prisma models, Zod schemas, Route Handlers, and UI | Required minimum `5.5+` for Zod v4 type inference (`TS1139` occurs on older TS toolchains) and Next.js 15 Typed Routes. | MEDIUM |
| **Prisma ORM & Client** | `^6.19.x` (`prisma@6`, `@prisma/client@6`) | Relational ORM, schema migrations, seed orchestration, type-safe PostgreSQL queries | Preserves native `url = env("DATABASE_URL")` and `directUrl = env("DIRECT_URL")` directly inside `prisma/schema.prisma` with `"postinstall": "prisma generate"` on Vercel—matching `.planning/PROJECT.md` cleanly without Prisma 7's mandatory `@prisma/adapter-pg` + `prisma.config.ts` refactor. Improvements over Prisma 5 include GA driver adapters and stricter TypeScript ergonomics. *(See Alternatives Considered for Prisma 7 EOL/upgrade note.)* | MEDIUM |
| **Cloud PostgreSQL (Neon primary / Supabase supported)** | PostgreSQL 16+ (Managed Free Tier) | Persistent cloud relational database (`DATABASE_URL` pooled + `DIRECT_URL` unpooled) | **Neon Free Tier** (`1 GB` storage/project, `100 CU-hours`/month, `5 GB` egress) scales to zero after 5 min inactivity (~200ms–1s cold wake-up) and **never locks/pauses** the project—ideal for greenfield/demo/Vercel preview workflows. **Supabase Free Tier** (`500 MB` DB, `5 GB` egress) stays always-on while active, but **auto-pauses after 7 days of complete inactivity** (manual unpause required). | MEDIUM |
| **Tailwind CSS + PostCSS** | `^4.3.5` (`tailwindcss@4`, `@tailwindcss/postcss`) | Utility-first styling & design token system (`#0F4C3A`, `#52796F`, `#B45309`, tabular numbers) | CSS-first `@theme` inside `app/globals.css` eliminates `tailwind.config.js` boilerplate, auto-scans source files, compiles via Rust engine, maps cleanly to `next/font/google` CSS variables (`--font-jakarta`, `--font-inter`), and provides native `tabular-nums` (`font-variant-numeric: tabular-nums`) for Rupiah, kg, shrinkage %, and HPP tables. | MEDIUM |

### Supporting Libraries

| Library | Version | Purpose | When to Use | Confidence |
|---------|---------|---------|-------------|------------|
| **`jose`** | `^6.3.0` | Stateless JWT signing (`SignJWT`) & verification (`jwtVerify`) for HTTP-only session cookies | **Always** for JWT auth in Next.js 15: built on Web Crypto API (`SubtleCrypto`), so it executes identically in **Edge `middleware.ts`** and **Node.js Route Handlers / Server Actions** without Node `crypto` crashes. | MEDIUM |
| **`bcryptjs`** | `^3.0.3` | Pure-JS password hashing & verification (`hash`, `compare`) for 7-role RBAC login & seed | **Always** on Vercel Serverless: avoids native C++ `node-gyp` build failures of `bcrypt`. **v3.x ships built-in TypeScript types**—do **not** install `@types/bcryptjs`. | MEDIUM |
| **`zod`** | `^4.6.7` | Runtime schema validation for API payloads (`/api/weighbridge/ingest`, DO, IPO batches, Orders, Expenses) & Server Actions | **Always** at every trust boundary. Note v4 syntax shifts: top-level `z.email()` / `z.uuid()`, unified `error` parameter (replacing `required_error` / `invalid_type_error`), and `z.flattenError()`. *(If preferring v3 syntax, import from `zod/v3-compat` or pin `zod@3`.)* | MEDIUM |
| **`recharts` + `react-is`** | `recharts@^3.11.3` + `react-is@^19.0.0` | Executive Dashboard & IPO charts (Input vs Output, shrinkage/yield trends, revenue vs operational expenses) | Use inside `"use client"` wrapper components wrapped in `<ResponsiveContainer>` with explicit parent height (`h-72` / `h-[320px]`). Recharts 3.x rewrote internal state management and removed legacy `react-smooth`/`recharts-scale` dependencies; explicit `react-is@19` prevents React 19 peer/resolution failures (`Could not resolve 'react-is'` or blank charts). | MEDIUM |
| **`lucide-react`** | `^1.88.0` | Corporate & operational SVG iconography (warehouse, weighbridge, leaf/circular economy, trucks, QC) | Use across Server and Client Components for crisp, tree-shakeable icons aligned with the Wilmar-style corporate interface. | MEDIUM |
| **`next/font/google`** | Built-in (`next@15`) | Zero-CLS self-hosted Google Fonts (`Plus_Jakarta_Sans`, `Inter`) | Configure in `app/layout.tsx` exposing `--font-jakarta` and `--font-inter` CSS variables consumed by Tailwind v4 `@theme`. | MEDIUM |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| **`tsx`** | Execute `prisma/seed.ts` directly in TypeScript (`npx prisma db seed`) | Add `"prisma": { "seed": "tsx prisma/seed.ts" }` in `package.json` so seeding 6 internal roles, demo Supplier, 4 Jangkos products, DOs, WeighbridgeLogs, and ProductionBatches works identically locally and in CI. |
| **ESLint (`eslint-config-next`)** | Next.js App Router, React Hooks, and TypeScript lint rules | Pin matching `15.5.x` version (`eslint-config-next@15`) to enforce Next.js `<Image>`, async API, and client/server boundary checks. |
| **Vercel CLI (`vercel`)** | Preview/production env sync & build verification (`vercel build`) | Validates `60s` Hobby function limits and `prisma generate` `postinstall` hook before pushing to GitHub. |

---

## Installation

> **Important:** Pin `next@15` and `prisma@6` explicitly rather than `@latest` so `npm install` does not pull Next.js `16.x` (`proxy.ts` breaking rename) or Prisma `7.x` (`prisma.config.ts` / `@prisma/adapter-pg` breaking config shift).

```bash
# Core framework & React 19
npm install next@15 react@19 react-dom@19

# Database ORM (Prisma 6 with schema.prisma url + directUrl support)
npm install @prisma/client@6

# Auth, Validation, Icons, Charts (note react-is@19 required for Recharts 3 + React 19)
npm install jose bcryptjs zod lucide-react recharts react-is@19

# Dev dependencies (note: DO NOT install @types/bcryptjs with bcryptjs v3+)
npm install -D prisma@6 typescript @types/node @types/react@19 @types/react-dom@19 tailwindcss @tailwindcss/postcss postcss tsx eslint eslint-config-next@15
```

### Required `package.json` Scripts & Seed Config

```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "postinstall": "prisma generate"
  },
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

### Required `prisma/schema.prisma` Datasource + Env Pattern

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL") // Pooled endpoint (Vercel runtime)
  directUrl = env("DIRECT_URL")   // Direct endpoint (prisma migrate / db push / seed)
}

generator client {
  provider = "prisma-client-js"
}
```

**Connection Strings by Provider (`.env.example`):**
- **Neon (Primary Recommended):**
  - `DATABASE_URL="postgresql://[user]:[password]@[endpoint]-pooler.[region].aws.neon.tech/[db]?sslmode=require"`
  - `DIRECT_URL="postgresql://[user]:[password]@[endpoint].[region].aws.neon.tech/[db]?sslmode=require"`
- **Supabase (Supported Alternative):**
  - `DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"` *(Supavisor transaction pooler on port `6543`; `?pgbouncer=true` disables unsupported prepared statements in Prisma 6)*
  - `DIRECT_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].supabase.co:5432/postgres"` *(Direct session connection on port `5432` for `prisma migrate`)*

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| **Next.js `15.5.x`** | **Next.js `14.2.x`** | Only if locked into a legacy React 18-only library. Next.js 14 is legacy: lacks native React 19 support, caches `fetch` aggressively by default (dangerous for real-time stock/weighbridge numbers), and uses synchronous `cookies()`/`params` APIs. |
| **Next.js `15.5.x`** | **Next.js `16.4.x` (`@latest`)** | If starting outside the `Next.js 14/15` constraint in `PROJECT.md` and willing to replace `middleware.ts` with `proxy.ts` (Node.js-only runtime; `export const runtime = 'edge'` disallowed in `proxy.ts`). |
| **Prisma `6.x`** | **Prisma `5.x`** | No reason for greenfield; Prisma 5 is older and lacks Prisma 6 runtime/TypeScript improvements while sharing the same `schema.prisma` pattern. |
| **Prisma `6.x`** | **Prisma `7.10.x` (`@latest`)** | Note honestly: Prisma 6 has reached its end-of-life support window as Prisma 7 became current. Choose Prisma 7 if you want official active maintenance and native JS connection pooling via `@prisma/adapter-pg` + `prisma.config.ts` (explicitly setting `connectionTimeoutMillis: 5000` because `pg` defaults to `0` / infinite). Avoid Prisma 7 for Phase 1 only if you want strict `schema.prisma` `url`/`directUrl` simplicity matching `PROJECT.md`. |
| **Tailwind CSS `v4`** | **Tailwind CSS `v3`** | Only if integrating an older third-party component library that mandates `tailwind.config.js` plugins. PT SERAYA JANGKOS builds custom Wilmar-style corporate cards/tables directly, making v4 `@theme` cleaner and faster. |
| **Recharts `3.11.x`** | **Recharts `2.15.x`** | Only if maintaining a React 18 codebase. On React 19 + Next.js 15, Recharts 2.x triggers `ERESOLVE` peer conflicts and context/blank-chart issues unless npm overrides are forced. |
| **Neon Free Tier** | **Supabase Free Tier** | Choose Supabase if you want zero 5-minute scale-to-zero cold wake-ups during active business hours *or* later plan to adopt Supabase Storage/Realtime—provided a weekly ping or traffic prevents the 7-day auto-pause. |
| **`jose` (`6.x`)** | **NextAuth / Auth.js v5** | Only if OAuth social login (Google/GitHub) or multi-provider federation is needed later. For 7-role internal + supplier credential login with stateless HTTP-only cookies and an API-keyed `/api/weighbridge/ingest` endpoint, `jose` + `bcryptjs` is lighter, transparent, and zero-magic. |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **SQLite (`file:./dev.db`)** | Ephemeral filesystem on Vercel Serverless Functions loses all writes between invocations/deployments and fails horizontal concurrency. Explicitly out of scope in `PROJECT.md`. | **Cloud PostgreSQL** (Neon or Supabase) via `DATABASE_URL` + `DIRECT_URL`. |
| **`jsonwebtoken` in `middleware.ts`** | Depends on Node.js built-in `crypto` module and crashes Edge Middleware (`Error: The Edge Runtime does not support Node.js 'crypto' module`). | **`jose`** (`SignJWT` / `jwtVerify` via Web Crypto `SubtleCrypto`). |
| **Native `bcrypt`** | Relies on C++ native bindings (`node-gyp`), causing cross-OS build mismatches (Windows dev vs Linux Vercel build) and serverless bundle failures. | **`bcryptjs` (`^3.0.3`)** pure JavaScript implementation. |
| **`@types/bcryptjs` alongside `bcryptjs@3`** | `bcryptjs` v3 ships native TypeScript declarations; keeping `@types/bcryptjs` causes stub conflicts and type warnings. | Uninstall `@types/bcryptjs`; use built-in types from `bcryptjs@3`. |
| **Direct `DATABASE_URL` without `?pgbouncer=true` on Supabase port `6543`** | Supavisor runs in transaction mode; Prisma prepared statements fail with `"prepared statement already exists"` errors under pooled connections. | Append `?pgbouncer=true` to Supabase `DATABASE_URL` (port `6543`) and keep port `5432` in `DIRECT_URL`. |
| **Prisma Client queries inside Edge `middleware.ts`** | Standard Prisma Client requires TCP sockets / Node.js runtime; Edge Runtime V8 isolates lack raw TCP sockets. | Verify JWT signature + role optimistically in `middleware.ts` via `jose`; perform authoritative DB/RBAC queries in Node.js Server Components, Server Actions, or Route Handlers. |
| **Recharts inside Server Components (`page.tsx` without `"use client"`)** | Recharts calls `window`, DOM measurements, and `ResizeObserver`, crashing SSR/RSC (`createContext is not a function`). | Dedicated `"use client"` chart components with explicit height + `<ResponsiveContainer>`. |
| **External image hotlinks in corporate landing/product cards** | Fragile availability and breaks Vercel image domain config; disallowed by `PROJECT.md` context. | Local embedded SVGs / `public/` static assets rendered via standard JSX or `next/image`. |
| **Large single-request CSV/bulk payloads (>4.5 MB) or slow >60s jobs** | Exceeds **Vercel Hobby Free Tier** limits (`4.5 MB` request/response body cap, `60s` max function duration). | Paginated queries, streamed/chunked imports, and indexed Prisma aggregates. |

---

## Stack Patterns by Variant

### Variant A: Edge `middleware.ts` + Node.js Data Access Layer (Recommended Default for Next.js 15)
- `middleware.ts` runs on Edge Runtime (sub-10ms cold start), reads the HTTP-only cookie (`seraya_session`), verifies JWT signature & expiration via `jose` (`jwtVerify`), checks role prefix access (e.g., `/supplier/*` vs `/dashboard/*`), and injects `x-user-id` / `x-user-role` headers or redirects unauthenticated visitors to `/#login`.
- Every Server Component, Server Action, and Route Handler (`app/api/...`) runs on the **Node.js Runtime** (default), re-reads/verifies the session via `await cookies()` + `jose`, and queries PostgreSQL via a global singleton `PrismaClient` (`globalThis.prisma` pattern in dev to prevent hot-reload connection exhaustion).

### Variant B: Next.js 15.5 Node.js Middleware (`export const runtime = 'nodejs'`)
- Available as stable in Next.js `15.5+` if middleware ever needs direct Node.js APIs (e.g., database session revocation check on every request).
- **Avoid by default** on Vercel Free Tier unless strict instant session revocation is required, because hitting PostgreSQL inside middleware adds a DB round-trip (and Neon cold wake-up risk) to every single navigation.

### Variant C: Machine-to-Machine Weighbridge Ingestion (`POST /api/weighbridge/ingest`)
- Dual-auth Route Handler on Node.js Runtime:
  1. **Hardware/Bridge Device:** validates `x-device-secret` / `Authorization: Bearer <WEIGHBRIDGE_API_KEY>` (constant-time comparison in Node `crypto.timingSafeEqual`).
  2. **Internal Web Simulator:** validates authenticated HTTP-only `seraya_session` cookie via `jose` with allowed operational role (`PETUGAS_GUDANG`, `PETUGAS_PRODUKSI`, `KEPALA_PRODUKSI`, `DIREKTUR`).
- Validates payload with Zod (`gross_weight_kg`, `tare_weight_kg`, `do_id` / `supplier_id`), computes `net_weight_kg = gross_weight_kg - tare_weight_kg` server-side inside `prisma.$transaction(...)` to atomically insert `WeighbridgeLogs` + `RawMaterialInputs` + `InventoryMovements` without manual admin weight entry.

### Variant D: Typography & Wilmar-Style Numeric Alignment (`next/font` + Tailwind v4)
- Load `Plus_Jakarta_Sans` (`--font-jakarta`) and `Inter` (`--font-inter`) via `next/font/google` in `app/layout.tsx`.
- Map `--font-heading` and `--font-sans` in `app/globals.css` `@theme`, and enforce Tailwind's `tabular-nums` utility across all weighbridge kg readouts, shrinkage/yield percentages, HPP/unit, and `Rp` currency cells.

---

## Version Compatibility & Platform Quotas

| Package / Platform | Compatible With / Limit | Critical Notes |
|--------------------|-------------------------|----------------|
| `next@15.5.x` + `react@19` | `recharts@3.11.x` + `react-is@19` | **Must** install `react-is@19` explicitly; wrap charts in `"use client"` with fixed-height parent container. |
| `next@15.5.x` | Async Dynamic APIs (`cookies()`, `headers()`, `params`, `searchParams`) | All dynamic request APIs return **Promises** in Next.js 15 and must be `await`-ed. `fetch` and `GET` Route Handlers are **uncached by default**. |
| `prisma@6` + `@prisma/client@6` | `DATABASE_URL` + `DIRECT_URL` | `postinstall: "prisma generate"` required in `package.json` for Vercel builds. |
| `zod@4.6.x` | `typescript@>=5.5` | Fails compilation (`TS1139`) on TypeScript `<5.5`. Use `z.email()`, unified `error` key, and `z.flattenError()`. |
| `bcryptjs@3.0.x` | Built-in TypeScript types | Do **not** install `@types/bcryptjs`. |
| **Vercel Hobby (Free Tier)** | `60s` max function duration, `4.5 MB` body limit, `100 GB`/mo bandwidth, `1M` invocations/mo, `4h` Active CPU / `360 GB-h` memory | Keep API responses lean, paginate tables (`take`/`skip`), and avoid heavy PDF/image buffers >4.5 MB in Route Handlers. |
| **Neon Free Tier** | `1 GB` storage/project, `100 CU-hours`/mo, `5 GB` egress/mo, 5-min scale-to-zero | Expect ~200ms–1s wake-up latency on first query after 5 min idle; no permanent pause lockout. |
| **Supabase Free Tier** | `500 MB` DB/project, `5 GB` egress/mo, max 2 projects, 7-day inactivity pause | Always-on while active, but pauses after 1 week of zero traffic; requires `?pgbouncer=true` on port `6543`. |

---

## Sources

- **Next.js 15 vs 14 vs 16 & Runtime Architecture:** [nextjs.org](https://nextjs.org) / npm `next` (`15.5.29` backport line vs `16.4.6` `proxy.ts` migration) — verified via `websearch` (`MEDIUM` confidence).
- **Prisma 6 vs 5 vs 7 & Pooling (`DATABASE_URL` / `DIRECT_URL`):** [prisma.io](https://prisma.io), [neon.com](https://neon.com), [supabase.com](https://supabase.com) — verified via `websearch` (`MEDIUM` confidence).
- **Vercel Hobby, Neon, and Supabase Free Tier Quotas:** [vercel.com](https://vercel.com), [neon.com](https://neon.com), [supabase.com](https://supabase.com) — verified via `websearch` (`MEDIUM` confidence).
- **Recharts 3.x (`3.11.3`) & React 19 `react-is` Compatibility:** [npmjs.com](https://www.npmjs.com/package/recharts), GitHub Recharts v3 migration notes — verified via `websearch` (`MEDIUM` confidence).
- **Tailwind CSS v4 (`4.3.5`) & `next/font/google` `tabular-nums`:** [tailwindcss.com](https://tailwindcss.com) — verified via `websearch` (`MEDIUM` confidence).
- **`jose` (`6.3.0`) vs `jsonwebtoken` & `bcryptjs` (`3.0.3`) + `zod` (`4.6.7`) + `lucide-react` (`1.88.0`):** [npmjs.com](https://www.npmjs.com), [zod.dev](https://zod.dev), [lucide.dev](https://lucide.dev) — verified via `websearch` (`MEDIUM` confidence).

---
*Stack research for: PT SERAYA JANGKOS — SIM Produksi & Bisnis (Agribusiness Circular Economy ERP/SIM)*
*Researched: 2026-12-07*
