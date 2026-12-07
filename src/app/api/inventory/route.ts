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

  const [movements, products] = await Promise.all([
    prisma.inventoryMovement.findMany({
      include: { product: { select: { name: true, sku: true } } },
      orderBy: { created_at: "desc" },
    }),
    prisma.product.findMany({ orderBy: { sku: "asc" } }),
  ]);

  return NextResponse.json({ movements, products });
}
