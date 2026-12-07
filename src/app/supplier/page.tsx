import { requireRole, getSupplierScope } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { SupplierPortalClient } from "@/components/supplier/SupplierPortalClient";

export default async function SupplierPage() {
  const session = await requireRole(["SUPPLIER"]);
  const supplierId = getSupplierScope(session);

  const [supplier, ordersRaw] = await Promise.all([
    prisma.supplier.findUnique({ where: { id: supplierId } }),
    prisma.deliveryOrder.findMany({
      where: { supplier_id: supplierId },
      include: {
        weighbridge_log: {
          select: {
            ticket_number: true,
            net_weight_kg: true,
            weighed_at: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
    }),
  ]);

  if (!supplier) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-8 text-center text-sm text-[#475569]">
        Data profil pemasok tidak ditemukan. Hubungi admin PT SERAYA JANGKOS.
      </div>
    );
  }

  const orders = ordersRaw.map((o) => ({
    id: o.id,
    do_number: o.do_number,
    requested_date: o.requested_date.toISOString(),
    scheduled_slot: o.scheduled_slot ?? "",
    estimated_weight_kg: Number(o.estimated_weight_kg),
    vehicle_plate: o.vehicle_plate,
    driver_name: o.driver_name,
    driver_phone: o.driver_phone,
    status: o.status,
    reschedule_reason: o.reschedule_reason ?? "",
    weighbridge_ticket: o.weighbridge_log?.ticket_number ?? null,
    weighbridge_net_kg: o.weighbridge_log
      ? Number(o.weighbridge_log.net_weight_kg)
      : null,
  }));

  return (
    <SupplierPortalClient
      userName={session.name}
      supplier={{
        name: supplier.name,
        supplier_code: supplier.supplier_code,
        monthly_quota_kg: Number(supplier.monthly_quota_kg),
        price_per_kg: Number(supplier.price_per_kg),
      }}
      initialOrders={orders}
    />
  );
}
