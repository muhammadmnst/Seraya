import { INTERNAL_ROLES } from "@/lib/auth";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { ReportsClient } from "@/components/dashboard/ReportsClient";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{
    mode?: string;
    date?: string;
    start?: string;
    end?: string;
    supplierId?: string;
    customerId?: string;
    productId?: string;
  }>;
}) {
  await requireRole(INTERNAL_ROLES);
  const sp = await searchParams;

  const today = new Date();
  const defaultEnd = today.toISOString().slice(0, 10);
  const defaultStartObj = new Date(today);
  defaultStartObj.setDate(today.getDate() - 29);
  const defaultStart = defaultStartObj.toISOString().slice(0, 10);

  const mode: "range" | "single" = sp.mode === "single" ? "single" : "range";
  const singleDate = sp.date || defaultEnd;
  const startStr = mode === "single" ? singleDate : sp.start || defaultStart;
  const endStr = mode === "single" ? singleDate : sp.end || defaultEnd;
  const supplierId = sp.supplierId || "";
  const customerId = sp.customerId || "";
  const productId = sp.productId || "";

  const startDt = new Date(`${startStr}T00:00:00.000Z`);
  const endDt = new Date(`${endStr}T23:59:59.999Z`);

  const [
    suppliers,
    customers,
    products,
    weighbridgeLogs,
    rawInputs,
    batches,
    movements,
    orders,
    expenses,
  ] = await Promise.all([
    prisma.supplier.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.customer.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.product.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.weighbridgeLog.findMany({
      where: {
        weighed_at: { gte: startDt, lte: endDt },
        ...(supplierId ? { delivery_order: { supplier_id: supplierId } } : {}),
      },
      include: { delivery_order: { include: { supplier: { select: { name: true } } } } },
      orderBy: { weighed_at: "desc" },
    }),
    prisma.rawMaterialInput.findMany({
      where: {
        created_at: { gte: startDt, lte: endDt },
        ...(supplierId
          ? { weighbridge_log: { delivery_order: { supplier_id: supplierId } } }
          : {}),
      },
      select: { raw_material_cost: true, transport_cost: true },
    }),
    prisma.productionBatch.findMany({
      where: {
        created_at: { gte: startDt, lte: endDt },
        ...(productId ? { product_id: productId } : {}),
      },
      include: { product: { select: { name: true } } },
      orderBy: { created_at: "desc" },
    }),
    prisma.inventoryMovement.findMany({
      where: {
        created_at: { gte: startDt, lte: endDt },
        ...(productId ? { product_id: productId } : {}),
      },
      include: { product: { select: { name: true } } },
      orderBy: { created_at: "desc" },
    }),
    prisma.order.findMany({
      where: {
        created_at: { gte: startDt, lte: endDt },
        ...(customerId ? { customer_id: customerId } : {}),
        ...(productId ? { product_id: productId } : {}),
      },
      include: {
        customer: { select: { name: true } },
        product: { select: { name: true } },
      },
      orderBy: { created_at: "desc" },
    }),
    prisma.operationalExpense.findMany({
      where: { expense_date: { gte: startDt, lte: endDt } },
      orderBy: { expense_date: "desc" },
    }),
  ]);

  const totalRawKg = weighbridgeLogs.reduce((s, w) => s + Number(w.net_weight_kg), 0);
  const totalOutputKg = batches.reduce((s, b) => s + Number(b.net_output_kg), 0);
  const avgYieldPct =
    batches.length > 0
      ? batches.reduce((s, b) => s + Number(b.yield_pct), 0) / batches.length
      : 0;
  const totalSalesRp = orders.reduce((s, o) => s + Number(o.total_price), 0);
  const totalRawCost = rawInputs.reduce(
    (s, r) => s + Number(r.raw_material_cost) + Number(r.transport_cost),
    0
  );
  const totalOpsCost = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalCostRp = totalRawCost + totalOpsCost;

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-6">
        <h1 className="font-[family-name:var(--font-jakarta)] text-xl font-semibold text-[#0F172A]">
          Laporan Operasional &amp; Bisnis
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Rekapitulasi penerimaan bahan baku, produksi, mutasi stok, serta penjualan berdasarkan
          tanggal atau rentang tanggal.
        </p>
      </div>

      <ReportsClient
        initialMode={mode}
        initialDate={singleDate}
        initialStart={startStr}
        initialEnd={endStr}
        initialSupplierId={supplierId}
        initialCustomerId={customerId}
        initialProductId={productId}
        suppliers={suppliers}
        customers={customers}
        products={products}
        kpi={{
          totalRawKg,
          totalOutputKg,
          avgYieldPct,
          totalSalesRp,
          totalCostRp,
          grossMarginRp: totalSalesRp - totalCostRp,
        }}
        weighbridgeRows={weighbridgeLogs.map((w) => ({
          id: w.id,
          ticketNumber: w.ticket_number,
          supplierName: w.delivery_order.supplier.name,
          vehiclePlate: w.delivery_order.vehicle_plate,
          grossKg: Number(w.gross_weight_kg),
          tareKg: Number(w.tare_weight_kg),
          netKg: Number(w.net_weight_kg),
          weighedAt: w.weighed_at.toISOString(),
        }))}
        productionRows={batches.map((b) => ({
          id: b.id,
          batchNumber: b.batch_number,
          productName: b.product.name,
          inputKg: Number(b.allocated_weight_kg),
          outputKg: Number(b.net_output_kg),
          shrinkagePct: Number(b.shrinkage_pct),
          yieldPct: Number(b.yield_pct),
          hppPerKg: Number(b.calculated_hpp_per_unit),
          createdAt: b.created_at.toISOString(),
        }))}
        inventoryRows={movements.map((m) => ({
          id: m.id,
          itemName: m.product?.name ?? m.item_type,
          movementType: m.movement_type,
          quantityKg: Number(m.quantity_kg),
          referenceNote: m.notes ?? m.reference_code,
          createdAt: m.created_at.toISOString(),
        }))}
        orderRows={orders.map((o) => ({
          id: o.id,
          orderNumber: o.order_number,
          customerName: o.customer.name,
          productName: o.product.name,
          quantityKg: Number(o.quantity_kg),
          totalPrice: Number(o.total_price),
          status: o.payment_status,
          createdAt: o.created_at.toISOString(),
        }))}
        expenseRows={expenses.map((e) => ({
          id: e.id,
          category: e.category,
          description: e.description,
          amount: Number(e.amount),
          expenseDate: e.expense_date.toISOString(),
        }))}
      />
    </div>
  );
}
