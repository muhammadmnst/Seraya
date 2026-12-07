---
phase: 02-auth-rbac-public-corporate-portal
plan: 02
subsystem: ui
tags: [nextjs, tailwind, lucide-react, corporate-portal, rbac-login]
requires:
  - phase: 02-auth-rbac-public-corporate-portal
    provides: /api/auth/login endpoint and 7-role RBAC session cookies
provides:
  - Sticky white corporate navbar (Navbar.tsx)
  - Full-width agribusiness hero banner with local SVG motif (HeroSection.tsx)
  - 2-column editorial Company Profile, 4 Tujuan Usaha, and Circular Economy Value Chain (CompanyProfileSection.tsx)
  - Filterable 4-product catalog with Fase 1 B2B and Fase 2 Ekspansi tabs (ProductCatalogSection.tsx)
  - Integrated login form with 7-role one-click demo fill (LoginSection.tsx)
  - Assembled public corporate portal (src/app/page.tsx)
affects: [03-core-operational-sim, 04-executive-dashboard]
tech-stack:
  added: []
  patterns: [modular-portal-sections, tabular-nums-specs, one-click-demo-fill]
key-files:
  created:
    - src/components/portal/Navbar.tsx
    - src/components/portal/HeroSection.tsx
    - src/components/portal/CompanyProfileSection.tsx
    - src/components/portal/ProductCatalogSection.tsx
    - src/components/portal/LoginSection.tsx
  modified:
    - src/app/page.tsx
decisions:
  - "All portal visuals use local inline SVGs and lucide-react icons with zero external image hotlinks"
metrics:
  duration: 4m
  completed_date: "2026-12-07"
status: complete
---

# Phase 02 Plan 02: Public Corporate Portal Summary

Wilmar-inspired public corporate portal for PT SERAYA JANGKOS with sticky navbar, local-SVG hero banner, 2-column editorial company profile & value chain, filterable 4-product catalog, and integrated 7-role one-click demo login.

## Tasks Completed

1. **Sticky Navbar & Full-Width Hero Banner** — Created `src/components/portal/Navbar.tsx` (`h-[72px]`, `PT SERAYA JANGKOS`, `Tentang Kami`, `Rantai Nilai`, `Produk`, `Login`, `Masuk SIM` CTA, 44px mobile menu) and `src/components/portal/HeroSection.tsx` (local geometric circular-economy SVG motif, `Dari Jangkos Hari Ini, Untuk Lingkungan yang Lebih Baik` headline, `Masuk SIM` & `Lihat Produk` CTAs).
2. **2-Column Editorial Company Profile, Value Chain & Filterable 4-Product Catalog** — Created `src/components/portal/CompanyProfileSection.tsx` (slogan, Pemberdayaan Tenaga Kerja Lokal, 4 Tujuan Usaha, 4-step Alur Rantai Nilai) and `src/components/portal/ProductCatalogSection.tsx` (4 products with `Semua Produk`, `Fase 1 — B2B`, `Fase 2 — Ekspansi` filter tabs, `#B45309` Phase 2 badge, `tabular-nums` specs, and empty state).
3. **Integrated Login Section & Page Assembly** — Created `src/components/portal/LoginSection.tsx` wired to `POST /api/auth/login` with inline `#DC2626` error banner, loading state, and 7-role one-click demo fill (`DIREKTUR`, `KEPALA_PRODUKSI`, `PETUGAS_PRODUKSI`, `PETUGAS_GUDANG`, `PEMASARAN`, `ADMIN_KEUANGAN`, `SUPPLIER`). Assembled all sections and corporate footer in `src/app/page.tsx`.

## Deviations from Plan

None - plan executed exactly as written.

## Verification

- `npx.cmd tsc --noEmit` — exited with code 0.
- `npm.cmd run build` — exited with code 0 (`/` prerendered cleanly alongside `/api/auth/*`, `/dashboard`, and `/supplier`).

## Self-Check: PASSED
