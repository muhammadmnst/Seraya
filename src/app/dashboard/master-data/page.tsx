import { INTERNAL_ROLES } from "@/lib/auth";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { MasterDataClient } from "@/components/dashboard/MasterDataClient";

export default async function MasterDataPage() {
  const session = await requireRole(INTERNAL_ROLES);

  const [suppliersRaw, customersRaw] = await Promise.all([
    prisma.supplier.findMany({ orderBy: { created_at: "desc" } }),
    prisma.customer.findMany({ orderBy: { created_at: "desc" } }),
  ]);

  const suppliers = suppliersRaw.map((s) => ({
    id: s.id,
    supplier_code: s.supplier_code,
    name: s.name,
    supplier_type: s.supplier_type,
    contact_person: s.contact_person,
    phone: s.phone,
    address: s.address,
    distance_km: Number(s.distance_km),
    contract_status: s.contract_status,
    price_per_kg: Number(s.price_per_kg),
    transport_rate: Number(s.transport_rate),
    monthly_quota_kg: Number(s.monthly_quota_kg),
    notes: s.notes ?? "",
    is_active: s.is_active,
  }));

  const customers = customersRaw.map((c) => ({
    id: c.id,
    customer_code: c.customer_code,
    name: c.name,
    customer_type: c.customer_type,
    contact_person: c.contact_person,
    phone: c.phone,
    email: c.email ?? "",
    address: c.address,
    city: c.city,
    contract_status: c.contract_status,
    payment_terms: c.payment_terms,
    notes: c.notes ?? "",
    is_active: c.is_active,
  }));

  return (
    <MasterDataClient
      initialSuppliers={suppliers}
      initialCustomers={customers}
      userRole={session.role}
    />
  );
}
