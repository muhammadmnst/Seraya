---
phase: 02-auth-rbac-public-corporate-portal
plan: 01
subsystem: auth-rbac
tags: [jose, jwt, bcryptjs, middleware, dal, rbac]
requires:
  - 01-foundation-database-seed
provides:
  - Stateless HTTP-only Cookie JWT authentication (`seraya_session`)
  - Edge Runtime route protection (`src/middleware.ts`)
  - `server-only` Data Access Layer (`src/lib/dal.ts`)
  - Auth API routes (`/api/auth/login`, `/api/auth/logout`, `/api/auth/me`)
  - Protected `/dashboard` and `/supplier` workspace shells
affects:
  - src/lib/auth.ts
  - src/lib/dal.ts
  - src/middleware.ts
  - src/app/api/auth/login/route.ts
  - src/app/api/auth/logout/route.ts
  - src/app/api/auth/me/route.ts
  - src/components/logout-button.tsx
  - src/app/dashboard/page.tsx
  - src/app/supplier/page.tsx
tech-stack:
  added: [jose, server-only]
  patterns: [HTTP-only JWT cookie, Edge middleware role isolation, server-only DAL]
key-files:
  created:
    - src/lib/auth.ts
    - src/lib/dal.ts
    - src/middleware.ts
    - src/app/api/auth/login/route.ts
    - src/app/api/auth/logout/route.ts
    - src/app/api/auth/me/route.ts
    - src/components/logout-button.tsx
    - src/app/dashboard/page.tsx
    - src/app/supplier/page.tsx
  modified:
    - package.json
status: complete
---

# Phase 02 Plan 01: Auth, RBAC & Protected Workspace Shells Summary

Stateless HTTP-only Cookie JWT authentication (`jose` + `bcryptjs`) with Edge `middleware.ts` route protection, `server-only` DAL (`requireRole`, `getSupplierScope`), and Indonesian-language `/dashboard` and `/supplier` shells.

## What Was Built

- **JWT & Cookie Helpers (`src/lib/auth.ts`):** Edge-safe `signSessionToken` / `verifySessionToken` using `jose` (`HS256`, 7-day expiry), `SESSION_COOKIE_NAME = "seraya_session"`, `INTERNAL_ROLES`, and `getRedirectPathForRole()`.
- **Server-Only DAL (`src/lib/dal.ts`):** `getSession()`, `requireAuth()`, `requireRole(allowedRoles)`, and `getSupplierScope(session)` enforcing `supplier_id` scoping.
- **Auth API Routes:**
  - `POST /api/auth/login`: Zod validation (`z.email()`), `prisma.user.findUnique`, `bcryptjs.compare`, HTTP-only `seraya_session` cookie, and Indonesian error messages on 401.
  - `POST /api/auth/logout`: Clears `seraya_session` cookie.
  - `GET /api/auth/me`: Returns current authenticated `SessionPayload` or 401.
- **Edge Middleware (`src/middleware.ts`):** Protects `/dashboard/:path*` and `/supplier/:path*`, redirecting unauthenticated users to `/#login` and isolating `SUPPLIER` from `/dashboard` and internal roles from `/supplier`.
- **Protected Shells:** `src/app/dashboard/page.tsx` and `src/app/supplier/page.tsx` with `LogoutButton` (`src/components/logout-button.tsx`).

## Verification

- `npx.cmd tsc --noEmit`: Passed (exit code 0).
- `npm.cmd run build`: Passed.

## Deviations from Plan

None — plan executed as written.
