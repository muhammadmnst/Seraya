import { INTERNAL_ROLES } from "@/lib/auth";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { ProductionClient } from "@/components/dashboard/ProductionClient";

export default async function ProductionPage() {
  const session = await requireRole(INTERNAL_ROLES);

  const [rawInputsRaw, productsRaw, batchesRaw] = await Promise.all([
    prisma.rawMaterialInput.findMany({
      include: {
        supplier: { select: { name: true } },
        production_batches: {
          where: { status: { not: "REJECTED" } },
          select: { allocated_weight_kg: true },
        },
      },
      orderBy: { received_date: "desc" },
    }),
    prisma.product.findMany({ orderBy: { sku: "asc" } }),
    prisma.productionBatch.findMany({
      include: {
        raw_input: { select: { batch_code: true } },
        product: { select: { name: true, sku: true } },
        supervisor: { select: { name: true } },
      },
      orderBy: { created_at: "desc" },
    }),
  ]);

  const rawInputs = rawInputsRaw
    .map((r) => {
      const used = r.production_batches.reduce(
        (sum, b) => sum + Number(b.allocated_weight_kg),
        0
      );
      const remaining = Math.max(0, Number(r.weight_kg) - used);
      return {
        id: r.id,
        batch_code: r.batch_code,
        supplier_name: r.supplier.name,
        weight_kg: Number(r.weight_kg),
        remaining_kg: remaining,
        total_cost: Number(r.raw_material_cost) + Number(r.transport_cost),
      };
    })
    .filter((r) => r.remaining_kg > 0);

  const products = productsRaw.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
  }));

  const batches = batchesRaw.map((b) => ({
    id: b.id,
    batch_number: b.batch_number,
    raw_batch_code: b.raw_input.batch_code,
    product_name: b.product.name,
    allocated_weight_kg: Number(b.allocated_weight_kg),
    shrinkage_pct: Number(b.shrinkage_pct),
    net_output_kg: Number(b.net_output_kg),
    reject_weight_kg: Number(b.reject_weight_kg),
    yield_pct: Number(b.yield_pct),
    labor_hours: Number(b.labor_hours),
    operational_cost: Number(b.operational_cost),
    calculated_hpp_per_unit: Number(b.calculated_hpp_per_unit),
    qc_moisture_ok: b.qc_moisture_ok,
    qc_particle_ok: b.qc_particle_ok,
    status: b.status,
    supervisor_name: b.supervisor.name,
  }));

  return (
    <ProductionClient
      rawInputs={rawInputs}
      products={products}
      batches={batches}
      userRole={session.role}
    />
  );
}
