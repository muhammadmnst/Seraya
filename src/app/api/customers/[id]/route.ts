import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";

const CUSTOMER_WRITE_ROLES = ["DIREKTUR", "PEMASARAN", "ADMIN_KEUANGAN"];

const updateCustomerSchema = z.object({
  customer_code: z.string().trim().min(2).optional(),
  name: z.string().trim().min(2).optional(),
  customer_type: z
    .enum([
      "B2B_PERKEBUNAN",
      "B2B_NURSERY",
      "B2B_KONTRAKTOR_LANSKAP",
      "B2B_INDUSTRI_ENERGI",
      "B2C_TOKO_SAPROTAN",
      "B2C_RESELLER",
      "B2C_RETAIL",
    ])
    .optional(),
  contact_person: z.string().trim().min(2).optional(),
  phone: z.string().trim().min(6).optional(),
  email: z.string().trim().email().nullable().optional().or(z.literal("")),
  address: z.string().trim().min(3).optional(),
  city: z.string().trim().min(2).optional(),
  contract_status: z.enum(["KONTRAK_RUTIN", "REGULER"]).optional(),
  payment_terms: z.enum(["COD", "NET_14", "NET_30"]).optional(),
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
  if (!CUSTOMER_WRITE_ROLES.includes(session.role)) {
    return NextResponse.json(
      { error: "Role Anda tidak memiliki izin mengubah data pelanggan" },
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

  const parsed = updateCustomerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pelanggan tidak valid" },
      { status: 400 }
    );
  }

  try {
    const customer = await prisma.customer.update({
      where: { id },
      data: {
        ...parsed.data,
        ...(parsed.data.email !== undefined ? { email: parsed.data.email || null } : {}),
      },
    });
    return NextResponse.json({ customer });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025") {
        return NextResponse.json({ error: "Pelanggan tidak ditemukan" }, { status: 404 });
      }
      if (err.code === "P2002") {
        return NextResponse.json({ error: "Kode pelanggan sudah digunakan" }, { status: 409 });
      }
    }
    return NextResponse.json({ error: "Gagal memperbarui pelanggan" }, { status: 500 });
  }
}
