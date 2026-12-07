import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";
import { INTERNAL_ROLES } from "@/lib/auth";

const CUSTOMER_WRITE_ROLES = ["DIREKTUR", "PEMASARAN", "ADMIN_KEUANGAN"];

const createCustomerSchema = z.object({
  customer_code: z.string().trim().min(2, "Kode pelanggan minimal 2 karakter"),
  name: z.string().trim().min(2, "Nama pelanggan wajib diisi"),
  customer_type: z.enum([
    "B2B_PERKEBUNAN",
    "B2B_NURSERY",
    "B2B_KONTRAKTOR_LANSKAP",
    "B2B_INDUSTRI_ENERGI",
    "B2C_TOKO_SAPROTAN",
    "B2C_RESELLER",
    "B2C_RETAIL",
  ]),
  contact_person: z.string().trim().min(2, "Nama kontak wajib diisi"),
  phone: z.string().trim().min(6, "Nomor telepon wajib diisi"),
  email: z.string().trim().email("Format email tidak valid").optional().or(z.literal("")),
  address: z.string().trim().min(3, "Alamat wajib diisi"),
  city: z.string().trim().min(2, "Kota wajib diisi"),
  contract_status: z.enum(["KONTRAK_RUTIN", "REGULER"]),
  payment_terms: z.enum(["COD", "NET_14", "NET_30"]),
  notes: z.string().trim().optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!INTERNAL_ROLES.includes(session.role)) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const customers = await prisma.customer.findMany({
    orderBy: { created_at: "desc" },
  });

  return NextResponse.json({ customers });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!CUSTOMER_WRITE_ROLES.includes(session.role)) {
    return NextResponse.json(
      { error: "Role Anda tidak memiliki izin menambah data pelanggan" },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid" }, { status: 400 });
  }

  const parsed = createCustomerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pelanggan tidak valid" },
      { status: 400 }
    );
  }

  try {
    const customer = await prisma.customer.create({
      data: {
        ...parsed.data,
        email: parsed.data.email || null,
      },
    });
    return NextResponse.json({ customer }, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json(
        { error: "Kode pelanggan sudah terdaftar" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Gagal menyimpan data pelanggan" },
      { status: 500 }
    );
  }
}
