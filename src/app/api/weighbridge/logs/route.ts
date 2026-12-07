import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";
import { INTERNAL_ROLES } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!INTERNAL_ROLES.includes(session.role)) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const logs = await prisma.weighbridgeLog.findMany({
    include: {
      supplier: { select: { name: true, supplier_code: true } },
      delivery_order: { select: { do_number: true, estimated_weight_kg: true, vehicle_plate: true } },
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
  });

  return NextResponse.json({ logs });
}
