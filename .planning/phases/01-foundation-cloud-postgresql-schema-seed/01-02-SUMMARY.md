# Summary: 01-02 — Prisma 6 Schema & Indonesian Seed

**Completed:** 2026-12-07
**Status:** Complete ✓

## Files Created
- [`prisma/schema.prisma`](file:///c:/SIM%20Seraya/prisma/schema.prisma) — 11 relational PostgreSQL tables (`User`, `Supplier`, `DeliveryOrder`, `WeighbridgeLog`, `Customer`, `Product`, `RawMaterialInput`, `ProductionBatch`, `InventoryMovement`, `Order`, `OperationalExpense`) with `DATABASE_URL` + `DIRECT_URL`, `@db.Decimal` precision, and `RawMaterialInput.weighbridge_log_id @unique` FK.
- [`src/lib/prisma.ts`](file:///c:/SIM%20Seraya/src/lib/prisma.ts) — `globalThis` PrismaClient singleton.
- [`prisma/seed.ts`](file:///c:/SIM%20Seraya/prisma/seed.ts) — Idempotent Indonesian seed with 6 internal role accounts (`@serayajangkos.co.id`), 1 demo `SUPPLIER` (`supplier@mitrajangkos.co.id`), 2 Suppliers, 2 Customers, 4 Products, DOs, WeighbridgeLogs, RawMaterialInputs, ProductionBatches, InventoryMovements, Orders, and OperationalExpenses in Rp & kg.

## Verification
- `npx.cmd prisma generate` → Generated Prisma Client (v6.19.3) ✓
- `npx.cmd prisma validate` → Schema is valid ✓
- `npx.cmd tsc --noEmit` → 0 errors ✓
- `npm.cmd run build` → Next.js 15.5.29 production build succeeded ✓
