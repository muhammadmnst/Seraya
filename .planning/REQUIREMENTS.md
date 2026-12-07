# Requirements: PT SERAYA JANGKOS — SIM Produksi & Bisnis

**Defined:** 2026-12-07
**Core Value:** Ketertelusuran dan akurasi alur bahan baku jangkos ke produk jadi secara end-to-end (DO Supplier → Timbangan Otomatis → Produksi IPO & HPP → Inventori → Penjualan B2B/B2C & Biaya).

## v1 Requirements

### Foundation & Database (FOUND)
- [ ] **FOUND-01**: Next.js 15 App Router + TypeScript + Tailwind CSS v4 project initialized with Wilmar-inspired design tokens (`#0F4C3A`, `#52796F`, `#B45309`, `#F8FAFC`, `#E2E8F0`), `Plus Jakarta Sans` + `Inter`, and `tabular-nums`
- [ ] **FOUND-02**: Prisma 6 PostgreSQL schema (`DATABASE_URL` + `DIRECT_URL`) with 11 relational tables (`Users`, `Suppliers`, `DeliveryOrders`, `WeighbridgeLogs`, `Customers`, `Products`, `RawMaterialInputs`, `ProductionBatches`, `InventoryMovements`, `Orders`, `OperationalExpenses`) — excluding founders/shareholding fields
- [ ] **FOUND-03**: Vercel-ready build config (`postinstall: prisma generate`, `.env.example`, clean `next.config`, `prisma/seed.ts` with 6 internal role accounts + demo Supplier + sample operational data in Rp & kg)

### Authentication & RBAC (AUTH)
- [ ] **AUTH-01**: Stateless HTTP-only Cookie JWT (`jose`) + `bcryptjs` login/logout (`/api/auth/login`, `/api/auth/logout`, `/api/auth/me`)
- [ ] **AUTH-02**: Edge `middleware.ts` route protection + `server-only` DAL (`requireRole()`, `session.supplierId` row-level scoping) for all 7 roles (`DIREKTUR`, `KEPALA_PRODUKSI`, `PETUGAS_PRODUKSI`, `PETUGAS_GUDANG`, `PEMASARAN`, `ADMIN_KEUANGAN`, `SUPPLIER`)

### Public Corporate Portal (PUB)
- [ ] **PUB-01**: Sticky white navbar (`PT SERAYA JANGKOS`, `Tentang Kami`, `Rantai Nilai`, `Produk`, `Login`, `Masuk SIM`) and full-width agribusiness hero banner with local SVG/visuals
- [ ] **PUB-02**: 2-column editorial Company Profile & Value Chain section (slogan, 4 tujuan usaha, pemberdayaan tenaga kerja lokal, alur rantai nilai)
- [ ] **PUB-03**: Product Catalog (Kompos Organik Jangkos, Mulsa Tanaman, Media Tanam, Briket Biomassa) with phase/category filter and integrated Login form with one-click demo fill

### Master Data & Supplier DO (DO)
- [ ] **DO-01**: Master Data `Suppliers` & `Customers` CRUD (monthly quota, price/kg, transport rate, distance km, B2B/B2C segments, payment terms `COD`/`NET_14`/`NET_30`)
- [ ] **DO-02**: Supplier DO Portal (`/supplier`) to submit DOs, track status (`REQUESTED` → `COMPLETED`), request reschedule, and view actual weighbridge results
- [ ] **DO-03**: Internal DO approval & delivery slot scheduling

### Weighbridge Auto-Ingest (WB)
- [ ] **WB-01**: `POST /api/weighbridge/ingest` supporting both `X-Device-Secret` (hardware/bridge) and internal operator session, with idempotent `ticket_number`
- [ ] **WB-02**: Atomic `prisma.$transaction` calculating `net_weight_kg = gross - tare`, creating `WeighbridgeLogs`, `RawMaterialInputs` (zero manual admin weight input), and `InventoryMovements` (`RAW_JANGKOS`, `IN`), plus Simulator UI

### Production IPO & Inventory (PROD)
- [ ] **PROD-01**: `ProductionBatches` management with `allocated_weight_kg`, `shrinkage_pct`, `net_output_kg`, `reject_weight_kg`, `yield_pct`, auto `calculated_hpp_per_unit`, and QC checklist (`qc_moisture_ok`, `qc_particle_ok`)
- [ ] **PROD-02**: Automated `InventoryMovements` ledger (`RAW_JANGKOS` & `FINISHED_GOOD`) and warehouse stock monitoring

### Sales, Expenses & Executive Dashboard (BIZ)
- [ ] **BIZ-01**: B2B/B2C `Orders` linked to `Customers` & `Products` with atomic stock deduction (`OUT`) and payment status tracking
- [ ] **BIZ-02**: `OperationalExpenses` tracking across all 6 categories (`VARIABLE_PRODUCTION`, `VARIABLE_LOGISTICS`, `FIXED_SALARY`, `FIXED_DEPRECIATION`, `COMPLIANCE_K3_APD`, `KPI_INCENTIVE`)
- [ ] **BIZ-03**: Executive Dashboard with real-time KPIs, Recharts Input vs Output & financial charts, and `README.md` Vercel + Supabase/Neon deployment guide

## Out of Scope

| Feature | Reason |
|---------|--------|
| Founders & shareholding governance (`share_percentage`) | Explicitly removed per project owner decision |
| Local SQLite database | Incompatible with persistent serverless deployment on Vercel |
| Direct browser RS-232 serial hardware integration | Replaced by HTTP `POST /api/weighbridge/ingest` + internal simulator |
| Third-party payment gateway | Tracked via `payment_status` and `COD`/`NET_14`/`NET_30` terms |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| FOUND-01 | Phase 1 | Pending |
| FOUND-02 | Phase 1 | Pending |
| FOUND-03 | Phase 1 | Pending |
| AUTH-01 | Phase 2 | Pending |
| AUTH-02 | Phase 2 | Pending |
| PUB-01 | Phase 2 | Pending |
| PUB-02 | Phase 2 | Pending |
| PUB-03 | Phase 2 | Pending |
| DO-01 | Phase 3 | Pending |
| DO-02 | Phase 3 | Pending |
| DO-03 | Phase 3 | Pending |
| WB-01 | Phase 4 | Pending |
| WB-02 | Phase 4 | Pending |
| PROD-01 | Phase 5 | Pending |
| PROD-02 | Phase 5 | Pending |
| BIZ-01 | Phase 6 | Pending |
| BIZ-02 | Phase 6 | Pending |
| BIZ-03 | Phase 6 | Pending |

**Coverage:**
- v1 requirements: 18 total
- Mapped to phases: 18
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-07*
*Last updated: 2026-12-07 after roadmap creation*
