import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";

const SUPPLIER_WRITE_ROLES = ["DIREKTUR", "KEPALA_PRODUKSI", "ADMIN_KEUANGAN"];

const updateSupplierSchema = z.object({
  supplier_code: z.string().trim().min(2).optional(),
  name: z.string().trim().min(2).optional(),
  supplier_type: z.enum(["PKS_SWASTA", "PKS_BUMN", "KEBUN_PLASMA", "PENGEPUL"]).optional(),
  contact_person: z.string().trim().min(2).optional(),
  phone: z.string().trim().min(6).optional(),
  address: z.string().trim().min(3).optional(),
  distance_km: z.coerce.number().min(0).optional(),
  contract_status: z.enum(["AKTIF_KONTRAK", "NON_KONTRAK"]).optional(),
  price_per_kg: z.coerce.number().positive().optional(),
  transport_rate: z.coerce.number().min(0).optional(),
  monthly_quota_kg: z.coerce.number().positive().optional(),
  notes: z.string().trim().nullable().optional(),
  is_active: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!SUPPLIER_WRITE_ROLES.includes(session.role)) {
    return NextResponse.json(
      { error: "Role Anda tidak memiliki izin mengubah data supplier" },
      { status: 403 }
    );
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid" }, { status: 400 });
  }

  const parsed = updateSupplierSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data supplier tidak valid" },
      { status: 400 }
    );
  }

  try {
    const supplier = await prisma.supplier.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ supplier });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025") {
        return NextResponse.json({ error: "Supplier tidak ditemukan" }, { status: 404 });
      }
      if (err.code === "P2002") {
        return NextResponse.json({ error: "Kode supplier sudah digunakan" }, { status: 409 });
      }
    }
    return NextResponse.json({ error: "Gagal memperbarui supplier" }, { status: 500 });
  }
}
