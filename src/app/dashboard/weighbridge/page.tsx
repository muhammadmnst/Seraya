import { INTERNAL_ROLES } from "@/lib/auth";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { WeighbridgeClient } from "@/components/dashboard/WeighbridgeClient";

export default async function WeighbridgePage() {
  const session = await requireRole(INTERNAL_ROLES);

  const [pendingDosRaw, logsRaw] = await Promise.all([
    prisma.deliveryOrder.findMany({
      where: {
        status: { in: ["APPROVED", "IN_TRANSIT"] },
        weighbridge_log: null,
      },
      include: {
        supplier: { select: { name: true, supplier_code: true } },
      },
      orderBy: { requested_date: "asc" },
    }),
    prisma.weighbridgeLog.findMany({
      include: {
        supplier: { select: { name: true, supplier_code: true } },
        delivery_order: {
          select: { do_number: true, estimated_weight_kg: true, vehicle_plate: true },
        },
        raw_material_input: {
          select: {
            batch_code: true,
            weight_kg: true,
            variance_vs_est_kg: true,
            raw_material_cost: true,
            transport_cost: true,
            initial_moisture_pct: true,
          },
        },
      },
      orderBy: { weighed_at: "desc" },
    }),
  ]);

  const pendingDos = pendingDosRaw.map((d) => ({
    id: d.id,
    do_number: d.do_number,
    supplier_name: d.supplier.name,
    vehicle_plate: d.vehicle_plate,
    estimated_weight_kg: Number(d.estimated_weight_kg),
    status: d.status,
  }));

  const logs = logsRaw.map((l) => ({
    id: l.id,
    ticket_number: l.ticket_number,
    do_number: l.delivery_order.do_number,
    vehicle_plate: l.delivery_order.vehicle_plate,
    supplier_name: l.supplier.name,
    gross_weight_kg: Number(l.gross_weight_kg),
    tare_weight_kg: Number(l.tare_weight_kg),
    net_weight_kg: Number(l.net_weight_kg),
    scale_device_id: l.scale_device_id,
    weighed_at: l.weighed_at.toISOString(),
    batch_code: l.raw_material_input?.batch_code ?? "—",
    variance_vs_est_kg: l.raw_material_input
      ? Number(l.raw_material_input.variance_vs_est_kg)
      : 0,
    raw_material_cost: l.raw_material_input
      ? Number(l.raw_material_input.raw_material_cost)
      : 0,
    transport_cost: l.raw_material_input
      ? Number(l.raw_material_input.transport_cost)
      : 0,
  }));

  return (
    <WeighbridgeClient
      pendingDos={pendingDos}
      logs={logs}
      userRole={session.role}
    />
  );
}
