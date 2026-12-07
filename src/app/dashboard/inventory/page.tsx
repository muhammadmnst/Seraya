import { INTERNAL_ROLES } from "@/lib/auth";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { InventoryClient } from "@/components/dashboard/InventoryClient";

export default async function InventoryPage() {
  await requireRole(INTERNAL_ROLES);

  const [movementsRaw, productsRaw] = await Promise.all([
    prisma.inventoryMovement.findMany({
      include: { product: { select: { name: true, sku: true } } },
      orderBy: { created_at: "desc" },
    }),
    prisma.product.findMany({ orderBy: { sku: "asc" } }),
  ]);

  let rawStockKg = 0;
  const finishedStockMap: Record<string, number> = {};

  for (const m of movementsRaw) {
    const qty = Number(m.quantity_kg);
    const delta = m.movement_type === "OUT" ? -qty : qty;
    if (m.item_type === "RAW_JANGKOS") {
      rawStockKg += delta;
    } else if (m.product_id) {
      finishedStockMap[m.product_id] = (finishedStockMap[m.product_id] ?? 0) + delta;
    }
  }

  const productStocks = productsRaw.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    stock_kg: finishedStockMap[p.id] ?? 0,
  }));

  const movements = movementsRaw.map((m) => ({
    id: m.id,
    item_type: m.item_type,
    product_name: m.product?.name ?? "Bahan Baku Jangkos",
    movement_type: m.movement_type,
    quantity_kg: Number(m.quantity_kg),
    reference_code: m.reference_code,
    notes: m.notes ?? "",
    created_at: m.created_at.toISOString(),
  }));

  return (
    <InventoryClient
      rawStockKg={rawStockKg}
      productStocks={productStocks}
      movements={movements}
    />
  );
}
