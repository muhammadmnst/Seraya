import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";
import { INTERNAL_ROLES } from "@/lib/auth";

const SUPPLIER_WRITE_ROLES = ["DIREKTUR", "KEPALA_PRODUKSI", "ADMIN_KEUANGAN"];

const createSupplierSchema = z.object({
  supplier_code: z.string().trim().min(2, "Kode supplier minimal 2 karakter"),
  name: z.string().trim().min(2, "Nama supplier wajib diisi"),
  supplier_type: z.enum(["PKS_SWASTA", "PKS_BUMN", "KEBUN_PLASMA", "PENGEPUL"]),
  contact_person: z.string().trim().min(2, "Nama kontak wajib diisi"),
  phone: z.string().trim().min(6, "Nomor telepon wajib diisi"),
  address: z.string().trim().min(3, "Alamat wajib diisi"),
  distance_km: z.coerce.number().min(0, "Jarak tidak boleh negatif"),
  contract_status: z.enum(["AKTIF_KONTRAK", "NON_KONTRAK"]),
  price_per_kg: z.coerce.number().positive("Harga per kg harus lebih dari 0"),
  transport_rate: z.coerce.number().min(0, "Tarif angkut tidak boleh negatif"),
  monthly_quota_kg: z.coerce.number().positive("Kuota bulanan harus lebih dari 0"),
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

  const suppliers = await prisma.supplier.findMany({
    orderBy: { created_at: "desc" },
  });

  return NextResponse.json({ suppliers });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!SUPPLIER_WRITE_ROLES.includes(session.role)) {
    return NextResponse.json(
      { error: "Role Anda tidak memiliki izin menambah data supplier" },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid" }, { status: 400 });
  }

  const parsed = createSupplierSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data supplier tidak valid" },
      { status: 400 }
    );
  }

  try {
    const supplier = await prisma.supplier.create({
      data: parsed.data,
    });
    return NextResponse.json({ supplier }, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json(
        { error: "Kode supplier sudah terdaftar" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Gagal menyimpan data supplier" },
      { status: 500 }
    );
  }
}
