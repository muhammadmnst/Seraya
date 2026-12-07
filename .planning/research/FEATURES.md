# Feature Research

**Domain:** Agribusiness Palm Oil EFB (*Jangkos*) Waste Processing Manufacturing SIM, Weighbridge/DO Traceability & Corporate Portal
**Researched:** 2026-12-07
**Confidence:** HIGH (domain requirements verified against `PROJECT.md` and agribusiness EFB composting / weighbridge ERP patterns)

---

## Feature Landscape

### Table Stakes (Users Expect These)

Features users and operational staff assume exist from day one. Missing any of these breaks the operational chain or makes the SIM feel incomplete compared to manual spreadsheets + standalone weighbridge apps.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **7-Role RBAC & Stateless Session Auth** | Internal ops (`DIREKTUR`, `KEPALA_PRODUKSI`, `PETUGAS_PRODUKSI`, `PETUGAS_GUDANG`, `PEMASARAN`, `ADMIN_KEUANGAN`) and external `SUPPLIER` must only see and mutate their authorized scope. | MEDIUM | HTTP-only Cookie JWT (`jose`/`jsonwebtoken` + `bcryptjs`) enforced in Next.js `middleware.ts` and every API Route Handler / Server Action. |
| **Supplier Portal (DO Submission, Status, Reschedule & Actual Weight View)** | Suppliers (PKS Swasta, PKS BUMN, Kebun Plasma, Pengepul) need self-service Delivery Order (DO) booking, arrival slot tracking, reschedule requests, and transparent verification of net weighed tonnage (`WeighbridgeLogs`). | MEDIUM | Scoped strictly to authenticated `supplier_id`; prevents suppliers from viewing competitor DOs or prices. |
| **Internal Delivery Schedule & Slot Management** | Warehouse/Receiving (`PETUGAS_GUDANG`) and Production Head (`KEPALA_PRODUKSI`) must approve/reject incoming DOs, assign arrival slots, and manage mill truck queues to prevent yard congestion. | LOW | State machine: `PENDING` → `APPROVED` / `RESCHEDULE_REQUESTED` → `ARRIVED` / `WEIGHED` / `CANCELLED`. |
| **Master Data: Suppliers & Customers** | Agribusiness procurement relies on supplier contracts (monthly quota in kg, agreed price/kg, freight tariff, distance km, partner type); sales requires customer profiles (B2B vs B2C segment, payment term `COD`/`NET_14`/`NET_30`, transaction history). | LOW | Enforce uniqueness and soft-deactivation (never hard-delete suppliers/customers with historical DOs or Orders). |
| **Raw Material Receiving Ledger (`WeighbridgeLogs` → `RawMaterialInputs`)** | Every incoming truck needs Gross, Tare, and Net weight (`kg`) plus timestamp, vehicle plate, and linked DO for financial settlement and mass balance. | MEDIUM | Must support automated ingest without manual weight override by admin. |
| **Production Batch Management (IPO)** | Plant supervisors and operators need to create `ProductionBatches`, assign raw jangkos inputs, record processing stages (shredding, windrow composting/moisture control, sieving/briquetting), and log final output kg. | MEDIUM | Core Input-Process-Output lifecycle linking raw material consumption to finished product lots. |
| **Automated Inventory Ledger (`InventoryMovements`)** | Stock balances for Raw Jangkos and 4 Finished Products cannot be edited directly as arbitrary numbers; every change must come from an auditable movement (`IN_WEIGHBRIDGE`, `OUT_PRODUCTION`, `IN_PRODUCTION`, `OUT_ORDER`, `ADJUSTMENT`). | MEDIUM | Prevents silent stock drift; ensures warehouse stock equals `SUM(movements)`. |
| **B2B & B2C Order Management (`Orders`)** | Sales (`PEMASARAN`) and Finance (`ADMIN_KEUANGAN`) expect order creation linked to `Customers` & `Products`, automatic stock validation, payment term assignment (`COD`, `NET_14`, `NET_30`), and payment status tracking (`UNPAID`, `PARTIAL`, `PAID`, `OVERDUE`). | MEDIUM | Must verify available finished goods stock before confirming fulfillment. |
| **Operational Expense Tracking (`OperationalExpenses`)** | Finance (`ADMIN_KEUANGAN`) needs to record factory/operational costs—explicitly including **K3/APD** (PPE/safety gear) and **KPI incentives** alongside fuel, maintenance, and utilities—to compute true net profitability. | LOW | Categorized ledger with date, nominal (Rp), category, and optional batch/period allocation. |
| **Public Product Catalog & Corporate Profile** | Prospective B2B plantations/nurseries and B2C resellers expect a credible corporate landing page explaining company profile, product specs, and phased availability before requesting an account or ordering. | LOW | Phase filter (`Fase 1 B2B` vs `Fase 2 Ekspansi`) on 4 core EFB products. |
| **Indonesian Localization & Numeric Formatting** | Local plant operators, finance staff, and Indonesian PKS suppliers expect Bahasa Indonesia UI, `Rp` currency, `kg` units, and aligned tabular figures. | LOW | `font-variant-numeric: tabular-nums` across all weighbridge, shrinkage, HPP, and currency columns. |

---

### Differentiators (Competitive Advantage)

High-value domain UX and integrity features tailored specifically to EFB/jangkos circular economy manufacturing and seamless portfolio/stakeholder evaluation.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Wilmar-Inspired Editorial Corporate Identity** | Elevates an EFB waste processor from "scrap contractor" to an authoritative, ESG-credible agribusiness partner. Clean `#0F4C3A` forest green palette, structured 2-column circular value chain, 4 business objectives, local empowerment narrative, and self-contained SVG/local visuals (zero broken external links). | MEDIUM | Enforced consistently from public landing page into the internal workspace shell via `ui-ux-pro-max` design standards. |
| **Zero-Manual-Weight Weighbridge Auto-Ingest + Dual-Auth Simulator** | Eliminates the #1 profit leak in agribusiness (manual weight tampering/ticket recycling). `POST /api/weighbridge/ingest` accepts hardware/bridge `API Key / Device Secret` AND authenticated internal sessions for a built-in Web Weighbridge Simulator, auto-computing `net_weight_kg` and atomically populating `RawMaterialInputs` + `InventoryMovements`. | HIGH | Prevents admin manual weight entry in UI; locks completed DOs against duplicate weighment; flags abnormal tare/quota deviations. |
| **One-Click Demo Fill on Integrated Login** | Allows directors, auditors, evaluators, or lecturers to test all 7 role perspectives (including Supplier Portal and Finance) in seconds without hunting through README credentials. | LOW | Role-selector pills/buttons on the integrated login form populate demo email/password cleanly while still executing real JWT auth. |
| **IPO Shrinkage, Yield & Auto-HPP Analytics** | Raw EFB loses **45–60% mass** during 45–60 day composting due to moisture evaporation and carbon degradation. Automatically computing `shrinkage_pct`, `yield_pct`, and real-time **HPP per kg** (`(Raw Material Cost + Allocated Ops/K3/KPI Overheads) / Actual Output kg`) gives management immediate visibility into process efficiency and pricing floor. | HIGH | Highlights abnormal shrinkage alerts (e.g., >65% loss) and links raw input costs from supplier `price_per_kg` + freight directly into batch HPP. |
| **Mandatory Production QC Gate (`qc_moisture_ok`, `qc_particle_ok`)** | Prevents unripe, overly wet (>50% final moisture), or poorly shredded/sieved compost from entering sellable B2B inventory. Only QC-passed batches release finished goods into `InventoryMovements`. | MEDIUM | Enforces hold/quarantine state if either QC boolean fails, protecting B2B plantation client trust. |
| **Executive Dashboard (Input vs Output & Circular Value Telemetry)** | Gives `DIREKTUR` and `KEPALA_PRODUKSI` a single-pane Recharts view comparing inbound EFB tonnage, production yield curves, product HPP vs selling price margin, supplier monthly quota utilization, and K3/KPI spend. | MEDIUM | Real-time aggregated PostgreSQL queries with tabular KPI cards. |
| **Phased Product Roadmap Catalog (Phase 1 B2B vs Phase 2 Expansion)** | Communicates business growth maturity cleanly: Phase 1 B2B (*Kompos Organik Jangkos*, *Mulsa Tanaman*, *Media Tanam*) active for immediate ordering; Phase 2 Expansion (*Briket Biomassa*) clearly badged with warm amber accent (`#B45309`). | LOW | Lets sales showcase future biomass energy capacity without confusing current stock availability. |

---

### Anti-Features (Commonly Requested, Often Problematic)

Features deliberately excluded from PT SERAYA JANGKOS SIM to prevent scope creep, deployment fragility, security holes, or domain mismatch.

| Anti-Feature | Why Requested | Why Problematic | Alternative |
|--------------|---------------|-----------------|-------------|
| **Founders & Shareholding Governance (`share_percentage`)** | Early corporate specs sometimes bundle cap-table/founder equity lists into operational ERPs. | Mixes sensitive legal/equity governance with daily plant/supplier operations; explicitly excluded by project owner so the system stays focused on production, logistics, and 7-role RBAC. | Keep corporate identity focused on circular value chain and operational roles (`DIREKTUR` etc.); manage shareholding offline in corporate legal records. |
| **Direct Browser Serial/RS-232 Hardware Integration (WebSerial)** | Weighbridge indicators output RS-232 serial strings. | Browser WebSerial fails across headless/mobile devices, requires HTTPS localhost permissions, breaks in multi-user cloud workspaces, and tightly couples UI to specific indicator drivers. | Expose `POST /api/weighbridge/ingest` protected by Device API Key for any lightweight local serial-to-HTTP bridge, paired with an internal Web Weighbridge Simulator for demos/testing. |
| **Manual Admin Weight Override in `RawMaterialInputs`** | Admins ask for "quick edit" boxes if a driver complains about a weight. | Destroys chain-of-custody trust; creates the primary vector for weight fraud and collusion in palm oil mills. | Enforce read-only weights sourced strictly from `WeighbridgeLogs`; handle legitimate disputes via documented `InventoryMovements` adjustment or supervised re-weigh log with reason. |
| **Local SQLite Database (`file:./dev.db`)** | Simple for local prototypes. | Fails catastrophically on Vercel Serverless (ephemeral filesystem wipes data between cold starts and lacks concurrent write locking). | Cloud PostgreSQL (Supabase / Neon) via `DATABASE_URL` + `DIRECT_URL` with Prisma migrations and seed script. |
| **Third-Party Payment Gateway (Midtrans/Xendit)** | Modern web apps often default to checkout gateways. | Agribusiness B2B compost/mulch orders run on bulk contracts (`NET_14`, `NET_30`, `COD`) settled via corporate bank transfer/invoice, not consumer credit cards; gateway fees and KYC delay v1 launch unnecessarily. | Track `payment_term` (`COD`, `NET_14`, `NET_30`) and `payment_status` (`UNPAID`, `PARTIAL`, `PAID`, `OVERDUE`) in `Orders` managed by `ADMIN_KEUANGAN`. |
| **Complex Double-Entry General Ledger / Tax E-Faktur Engine** | Finance teams sometimes ask for full ERP chart-of-accounts. | Massive complexity (journals, fiscal close, CoreTax/e-Faktur API) that bloats v1 without helping EFB traceability or batch HPP. | Provide clean `OperationalExpenses` (including K3/APD & KPI incentives), `Orders` receivables tracking, and batch HPP/margin reporting exportable/auditable by accounting. |
| **Real-Time WebSocket Streaming / IoT Windrow Temperature Sensors** | Cool Industry 4.0 demo appeal. | Increases infrastructure cost (Vercel serverless doesn't host stateful WS servers natively) and requires physical IoT sensors not yet deployed. | Standard request-response Route Handlers / Server Actions + manual QC checklist (`qc_moisture_ok`, `qc_particle_ok`) per batch. |

---

## Edge States & Domain Failure Modes

Operational edge states that distinguish a production-grade agribusiness SIM from a fragile CRUD prototype:

1. **Duplicate / Recycled DO Weighbridge Submission:**
   - *Risk:* A truck or bridge script submits `POST /api/weighbridge/ingest` twice for the same `DeliveryOrder` (ticket recycling).
   - *Handling:* Enforce idempotency / state guard — once a DO transitions to `WEIGHED`/`COMPLETED` (or exceeds allowed tolerance), reject subsequent weighbridge ingest requests with HTTP `409 Conflict` and audit log the attempt.
2. **Invalid Weight Math (`gross_weight_kg <= tare_weight_kg` or negative net):**
   - *Risk:* Sensor glitch or swapped Gross/Tare inputs produce zero or negative `net_weight_kg`.
   - *Handling:* Validate via Zod at `/api/weighbridge/ingest` (`gross > tare > 0`, `net = gross - tare`); reject invalid payloads (`400 Bad Request`) before touching `RawMaterialInputs`.
3. **Supplier Monthly Quota Exceeded:**
   - *Risk:* A supplier submits DOs exceeding their contracted `monthly_quota_kg`.
   - *Handling:* Display live remaining monthly quota on both Supplier DO form and internal Delivery Schedule approval screen; allow warning flag or block over-quota approvals unless overridden by `KEPALA_PRODUKSI`.
4. **Reschedule Conflict After Approval:**
   - *Risk:* Supplier requests reschedule after a DO is already marked `ARRIVED` or `WEIGHED`.
   - *Handling:* Permit `reschedule` requests only in `PENDING` or `APPROVED` states; lock once vehicle check-in/weighing occurs.
5. **Production Batch Output > Raw Input (Impossible Mass Balance) or Failed QC:**
   - *Risk:* Typo logs 5,000 kg output from 3,000 kg input (`shrinkage_pct < 0`), or operator tries to sell an uninspected batch.
   - *Handling:* Validate `output_kg <= input_kg` (unless explicit moisture/additive co-composting input is logged, flagged for review); block `IN_PRODUCTION` finished goods `InventoryMovements` creation until both `qc_moisture_ok` and `qc_particle_ok` are `true`.
6. **Overselling Finished Goods Stock on Order Creation:**
   - *Risk:* Concurrent or bulk B2B orders exceed available `Product.stock_kg`.
   - *Handling:* Wrap Order confirmation and `OUT_ORDER` `InventoryMovements` inside a Prisma `$transaction` checking `available_stock >= order_qty_kg`.
7. **Unauthorized Role Cross-Access / Simulator Abuse:**
   - *Risk:* A `SUPPLIER` user tries to hit `/api/weighbridge/ingest` using their browser session cookie, or `PEMASARAN` tries to modify `OperationalExpenses`.
   - *Handling:* `POST /api/weighbridge/ingest` accepts *either* a valid `x-weighbridge-key` header *or* an internal role session (`PETUGAS_GUDANG`, `KEPALA_PRODUKSI`, `DIREKTUR`) — **never** `SUPPLIER` or `PEMASARAN`.

---

## Feature Dependencies

```
[7-Role Auth & RBAC Middleware]
    └──enables──> [Master Data: Suppliers, Customers, Products]
                      ├──enables──> [Supplier Portal: DO Submission & Schedule]
                      │                 └──requires──> [Weighbridge Auto-Ingest API & Simulator]
                      │                                    └──creates──> [WeighbridgeLogs + RawMaterialInputs]
                      │                                                      └──triggers──> [InventoryMovements (IN_WEIGHBRIDGE)]
                      │                                                                        └──feeds──> [ProductionBatches (IPO)]
                      │                                                                                      ├──uses──> [OperationalExpenses (K3/APD, KPI, Overhead)] ──> [Auto HPP/Unit]
                      │                                                                                      └──requires──> [QC Checklist Gate]
                      │                                                                                                        └──triggers──> [InventoryMovements (IN_PRODUCTION)]
                      │                                                                                                                          └──enables──> [B2B/B2C Orders]
                      │                                                                                                                                            └──triggers──> [InventoryMovements (OUT_ORDER)]
                      └──enables──> [Public Wilmar-Style Portal & Phased Product Catalog]

[All Transactional Modules (DO, Weighbridge, Production, Inventory, Orders, Expenses)]
    └──feeds──> [Executive Dashboard & IPO/Margin Analytics]
```

### Dependency Notes

- **DO → WeighbridgeLog → RawMaterialInput → InventoryMovement:** This is an atomic causal chain. A `RawMaterialInput` cannot exist without a `WeighbridgeLog`, and raw jangkos inventory cannot increase without a valid weighbridge event (preventing phantom stock).
- **OperationalExpenses → ProductionBatch HPP:** `OperationalExpenses` (including K3/APD safety costs and KPI incentives) can be built independently, but full **HPP per unit** accuracy requires aggregating raw material purchase + freight cost (`RawMaterialInputs` × Supplier `price_per_kg` + `freight_rate`) alongside allocated operational overhead.
- **ProductionBatch QC → Finished Goods Inventory → Orders:** `Orders` depend on `Product` inventory populated via `ProductionBatches` passing QC (`qc_moisture_ok && qc_particle_ok`). Seeding realistic initial batches and stock ensures B2B/B2C order demos work immediately on day one.
- **Public Portal & One-Click Demo Fill → RBAC:** Public landing page requires no auth, while its integrated login form routes each of the 7 roles directly to their role-appropriate workspace dashboard.

---

## MVP Definition

### Launch With (v1)

Minimum complete end-to-end operational loop required by `PROJECT.md`:

- [ ] **Auth & 7-Role RBAC** — Stateless HTTP-only Cookie JWT + `middleware.ts` + integrated login with One-Click Demo Fill.
- [ ] **Public Wilmar-Inspired Corporate Portal** — Sticky navbar, full hero banner with SERAYA slogan, 2-col company intro & circular value chain (4 business objectives + local empowerment), phased product catalog (Phase 1 B2B & Phase 2 Expansion), local SVG visuals.
- [ ] **Master Data CRUD** — `Suppliers` (quota, price/kg, freight, distance, type), `Customers` (B2B/B2C, payment terms, history), `Products` (4 EFB products).
- [ ] **Supplier DO Portal & Internal Delivery Schedule** — DO creation, approval/slot scheduling, reschedule flow, actual weighbridge weight visibility.
- [ ] **Weighbridge Auto-Ingest (`POST /api/weighbridge/ingest`) & Web Simulator** — Dual auth (API Key + internal role session), auto `net_weight_kg`, atomic creation of `WeighbridgeLogs` → `RawMaterialInputs` → `InventoryMovements` (`IN_WEIGHBRIDGE`), duplicate DO lock.
- [ ] **Production IPO & QC Module** — `ProductionBatches` linking raw jangkos inputs to outputs, auto `shrinkage_pct`, `yield_pct`, auto HPP/unit (Rp/kg), `qc_moisture_ok` & `qc_particle_ok` gate, auto `InventoryMovements` (`OUT_PRODUCTION` & `IN_PRODUCTION`).
- [ ] **Inventory, B2B/B2C Orders & Operational Expenses** — Immutable `InventoryMovements` audit view, `Orders` with stock validation & `COD`/`NET_14`/`NET_30` status tracking, `OperationalExpenses` with K3/APD & KPI incentive categories.
- [ ] **Executive Dashboard & Indonesian Seed Data** — KPI cards (`tabular-nums`), Recharts Input vs Output & expense breakdown, full `prisma/seed.ts` in Rp & kg, Vercel + Cloud PostgreSQL deployment readiness (`README.md`).

### Add After Validation (v1.x)

High-leverage enhancements once core operational flow is validated in production:

- [ ] **Printable QR-Coded Weighbridge Ticket & Delivery Surat Jalan (PDF)** — Trigger: Suppliers and truck drivers request physical/PDF receipts at the mill gate.
- [ ] **Overdue Receivables (`NET_14` / `NET_30`) Automated Aging Alerts** — Trigger: `ADMIN_KEUANGAN` manages >20 active B2B credit orders per month.
- [ ] **CSV / Excel Export for Accounting & Audit** — Trigger: Monthly tax/audit reconciliation by external accountants.
- [ ] **Supplier Performance & Moisture/Impurity Deduction Matrix** — Trigger: Need to penalize excessively wet/contaminated raw jangkos deliveries automatically on net payable weight.

### Future Consideration (v2+)

Defer until plant operations scale beyond single-plant Phase 1/Phase 2:

- [ ] **Edge Serial-to-HTTP Bridge Agent (Node/Electron)** — Lightweight daemon reading Mettler Toledo / Avery / Yaohua RS-232 scales and pushing directly to `POST /api/weighbridge/ingest`.
- [ ] **Multi-Plant / Multi-Warehouse Transfer (`InventoryMovements`)** — Needed only when PT SERAYA JANGKOS opens a second processing site near another PKS cluster.
- [ ] **Automated Biomass Briquette Calorific & Carbon Credit Telemetry** — Expansion analytics for Phase 2 industrial energy buyers.

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| 7-Role Auth + RBAC Middleware | HIGH | MEDIUM | P1 |
| Public Wilmar-Inspired Portal + Demo Login | HIGH | MEDIUM | P1 |
| Master Data (Suppliers, Customers, Products) | HIGH | LOW | P1 |
| Supplier DO Portal & Internal Schedule | HIGH | MEDIUM | P1 |
| Weighbridge Auto-Ingest API + Simulator | HIGH | HIGH | P1 |
| Production IPO (Shrinkage/Yield/HPP/QC) | HIGH | HIGH | P1 |
| Atomic InventoryMovements Ledger | HIGH | MEDIUM | P1 |
| B2B/B2C Orders & Payment Term Tracking | HIGH | MEDIUM | P1 |
| Operational Expenses (incl. K3/APD & KPI) | MEDIUM | LOW | P1 |
| Executive Dashboard & Recharts Analytics | HIGH | MEDIUM | P1 |
| Printable PDF Weighbridge Ticket / Invoice | MEDIUM | MEDIUM | P2 |
| Payment Aging & Credit Limit Warnings | MEDIUM | LOW | P2 |
| Physical RS-232 Edge Bridge Agent | LOW (for v1 web launch) | HIGH | P3 |

**Priority key:**
- P1: Must have for v1 launch
- P2: Should have, add in v1.x after core validation
- P3: Nice to have, future consideration (v2+)

---

## Competitor Feature Analysis

| Feature | Manual Spreadsheets + Standalone Scale App | Generic SME Accounting (Accurate / Jurnal.id) | PT SERAYA JANGKOS SIM (Our Approach) |
|---------|--------------------------------------------|-----------------------------------------------|--------------------------------------|
| **Corporate Identity & B2B Catalog** | None (separate WordPress site) | None | Integrated Wilmar-inspired editorial portal + phased catalog + demo login |
| **Supplier DO Self-Service** | WhatsApp/phone calls, manual Excel log | None (internal PO only) | Dedicated `SUPPLIER` portal for DO submission, slot tracking, reschedule & actual net weight view |
| **Weighbridge Anti-Fraud** | Easy manual Excel edits; high ticket-recycling risk | Manual bill entry; no weighbridge link | Zero-manual-weight `POST /api/weighbridge/ingest` + DO state lock + dual API-Key/Simulator auth |
| **EFB Shrinkage & Yield Tracking** | Ad-hoc monthly guesses | Weak for 45–60% biological moisture shrinkage | Native `shrinkage_pct`, `yield_pct`, and `qc_moisture_ok` / `qc_particle_ok` release gate |
| **HPP & K3/KPI Cost Visibility** | Disconnected from production tonnage | Accounting-centric, poor per-batch mass balance | Auto HPP/kg linking raw EFB + freight + operational/K3/KPI expenses |
| **Deployment & Cost** | Local PC lock-in, data loss risk | Paid per-seat SaaS subscription | Single-repo Next.js + Cloud PostgreSQL deployable on Vercel Free Tier |

---

## Sources

- Project requirements & constraints: `c:/SIM Seraya/.planning/PROJECT.md`
- Agribusiness EFB (Empty Fruit Bunch) composting mass balance & moisture/shrinkage dynamics (45–60% weight reduction over 45–60 day cycle, 60–70% optimal moisture, weighbridge inbound/outbound audit): Industry research via `search_web` (GAPKI, ResearchGate, CIRAD, PJOES references).
- Agribusiness weighbridge-to-ERP DO workflow & fraud prevention (Gross-Tare-Net automation, zero manual keyboard weight entry, DO completion lock against ticket recycling, RBAC separation of scale operator vs financial rates): Industry research via `search_web` (MirageMetrics, EasyCloudERP, VisionAI, WeForTec).
- Process manufacturing batch ERP workflow (IPQC hold/release gate, normal vs abnormal shrinkage, batch lot traceability, HPP/COGM absorption): Industry research via `search_web` (Versich, Peacksoft, TessaERP).
- Wilmar International corporate design & vertically integrated agribusiness sustainability narrative (linear value chain, 4 core pillars, traceability & shared value): `wilmar-international.com` structure review via `search_web`.

---
*Feature research for: PT SERAYA JANGKOS — SIM Produksi & Bisnis*
*Researched: 2026-12-07*
