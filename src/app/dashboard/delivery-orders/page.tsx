import { INTERNAL_ROLES } from "@/lib/auth";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { DeliveryOrdersClient } from "@/components/dashboard/DeliveryOrdersClient";

export default async function DeliveryOrdersPage() {
  const session = await requireRole(INTERNAL_ROLES);

  const ordersRaw = await prisma.deliveryOrder.findMany({
    include: {
      supplier: { select: { name: true, supplier_code: true } },
      weighbridge_log: { select: { ticket_number: true, net_weight_kg: true } },
    },
    orderBy: { created_at: "desc" },
  });

  const orders = ordersRaw.map((o) => ({
    id: o.id,
    do_number: o.do_number,
    supplier_name: o.supplier.name,
    supplier_code: o.supplier.supplier_code,
    requested_date: o.requested_date.toISOString(),
    scheduled_slot: o.scheduled_slot ?? "",
    estimated_weight_kg: Number(o.estimated_weight_kg),
    vehicle_plate: o.vehicle_plate,
    driver_name: o.driver_name,
    status: o.status,
    reschedule_reason: o.reschedule_reason ?? "",
    weighbridge_net_kg: o.weighbridge_log
      ? Number(o.weighbridge_log.net_weight_kg)
      : null,
  }));

  return <DeliveryOrdersClient initialOrders={orders} userRole={session.role} />;
}
