import { NextResponse } from "next/server";
import { z } from "zod";
import type { DeliveryOrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";
import { INTERNAL_ROLES } from "@/lib/auth";

const createDoSchema = z.object({
  supplier_id: z.string().trim().optional(),
  requested_date: z.string().min(1, "Tanggal pengiriman wajib diisi"),
  estimated_weight_kg: z.coerce
    .number()
    .positive("Estimasi berat harus lebih dari 0 kg"),
  vehicle_plate: z.string().trim().min(3, "Plat nomor kendaraan wajib diisi"),
  driver_name: z.string().trim().min(2, "Nama sopir wajib diisi"),
  driver_phone: z.string().trim().min(6, "Nomor HP sopir wajib diisi"),
});

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const statusParam = searchParams.get("status") as DeliveryOrderStatus | null;

  if (session.role === "SUPPLIER") {
    if (!session.supplierId) {
      return NextResponse.json(
        { error: "Akun supplier belum terhubung ke data pemasok" },
        { status: 403 }
      );
    }

    const orders = await prisma.deliveryOrder.findMany({
      where: {
        supplier_id: session.supplierId,
        ...(statusParam ? { status: statusParam } : {}),
      },
      include: {
        weighbridge_log: {
          select: {
            ticket_number: true,
            gross_weight_kg: true,
            tare_weight_kg: true,
            net_weight_kg: true,
            weighed_at: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json({ deliveryOrders: orders });
  }

  if (!INTERNAL_ROLES.includes(session.role)) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const orders = await prisma.deliveryOrder.findMany({
    where: statusParam ? { status: statusParam } : undefined,
    include: {
      supplier: { select: { name: true, supplier_code: true } },
      approved_by: { select: { name: true } },
      weighbridge_log: {
        select: {
          ticket_number: true,
          net_weight_kg: true,
          weighed_at: true,
        },
      },
    },
    orderBy: { created_at: "desc" },
  });

  return NextResponse.json({ deliveryOrders: orders });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }

  const canCreateInternal = ["DIREKTUR", "KEPALA_PRODUKSI"].includes(session.role);
  if (session.role !== "SUPPLIER" && !canCreateInternal) {
    return NextResponse.json(
      { error: "Role Anda tidak dapat mengajukan DO baru" },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid" }, { status: 400 });
  }

  const parsed = createDoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data DO tidak valid" },
      { status: 400 }
    );
  }

  // Enforce strict supplier scoping: SUPPLIER always uses session.supplierId
  const targetSupplierId =
    session.role === "SUPPLIER" ? session.supplierId : parsed.data.supplier_id;

  if (!targetSupplierId) {
    return NextResponse.json(
      { error: "Supplier wajib ditentukan" },
      { status: 400 }
    );
  }

  const dateObj = new Date(parsed.data.requested_date);
  if (Number.isNaN(dateObj.getTime())) {
    return NextResponse.json(
      { error: "Format tanggal pengiriman tidak valid" },
      { status: 400 }
    );
  }

  const ymd = dateObj.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  const doNumber = `DO-${ymd}-${suffix}`;

  const created = await prisma.deliveryOrder.create({
    data: {
      do_number: doNumber,
      supplier_id: targetSupplierId,
      requested_date: dateObj,
      estimated_weight_kg: parsed.data.estimated_weight_kg,
      vehicle_plate: parsed.data.vehicle_plate.toUpperCase(),
      driver_name: parsed.data.driver_name,
      driver_phone: parsed.data.driver_phone,
      status: "REQUESTED",
    },
  });

  return NextResponse.json({ deliveryOrder: created }, { status: 201 });
}
