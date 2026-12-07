import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";
import { INTERNAL_ROLES } from "@/lib/auth";

const ORDER_WRITE_ROLES = ["DIREKTUR", "PEMASARAN", "ADMIN_KEUANGAN"];

const createOrderSchema = z.object({
  customer_id: z.string().trim().min(1, "Pelanggan wajib dipilih"),
  product_id: z.string().trim().min(1, "Produk wajib dipilih"),
  quantity_kg: z.coerce.number().positive("Kuantitas pesanan harus > 0 kg"),
  payment_status: z.enum(["UNPAID", "PARTIAL", "PAID"]).default("UNPAID"),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!INTERNAL_ROLES.includes(session.role)) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const orders = await prisma.order.findMany({
    include: {
      customer: {
        select: { name: true, customer_type: true, payment_terms: true },
      },
      product: { select: { sku: true, name: true, selling_price: true } },
      sales_rep: { select: { name: true } },
    },
    orderBy: { order_date: "desc" },
  });

  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!ORDER_WRITE_ROLES.includes(session.role)) {
    return NextResponse.json(
      { error: "Role Anda tidak memiliki izin membuat pesanan" },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid" }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pesanan tidak valid" },
      { status: 400 }
    );
  }

  const { customer_id, product_id, quantity_kg, payment_status } = parsed.data;
  const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  const orderNumber = `ORD-${ymd}-${suffix}`;

  try {
    const order = await prisma.$transaction(
      async (tx) => {
        const [customer, product, movements] = await Promise.all([
          tx.customer.findUnique({ where: { id: customer_id } }),
          tx.product.findUnique({ where: { id: product_id } }),
          tx.inventoryMovement.findMany({
            where: { item_type: "FINISHED_GOOD", product_id },
            select: { movement_type: true, quantity_kg: true },
          }),
        ]);

        if (!customer) throw new Error("CUSTOMER_NOT_FOUND");
        if (!product) throw new Error("PRODUCT_NOT_FOUND");

        const availableStock = movements.reduce((sum, m) => {
          const q = Number(m.quantity_kg);
          return m.movement_type === "OUT" ? sum - q : sum + q;
        }, 0);

        if (quantity_kg > availableStock) {
          throw new Error(`INSUFFICIENT_STOCK:${availableStock.toFixed(2)}`);
        }

        const totalPrice = Number(
          (quantity_kg * Number(product.selling_price)).toFixed(2)
        );

        const created = await tx.order.create({
          data: {
            order_number: orderNumber,
            customer_id,
            product_id,
            quantity_kg,
            total_price: totalPrice,
            order_status: "CONFIRMED",
            payment_status,
            sales_rep_id: session.userId,
          },
        });

        await tx.inventoryMovement.create({
          data: {
            item_type: "FINISHED_GOOD",
            product_id,
            movement_type: "OUT",
            quantity_kg,
            reference_code: orderNumber,
            notes: `Pengiriman pesanan ${orderNumber} ke ${customer.name}`,
          },
        });

        return created;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "CUSTOMER_NOT_FOUND") {
        return NextResponse.json({ error: "Pelanggan tidak ditemukan" }, { status: 404 });
      }
      if (err.message === "PRODUCT_NOT_FOUND") {
        return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
      }
      if (err.message.startsWith("INSUFFICIENT_STOCK:")) {
        const rem = err.message.split(":")[1];
        return NextResponse.json(
          { error: `Stok produk jadi tersedia hanya ${rem} kg` },
          { status: 400 }
        );
      }
    }
    return NextResponse.json(
      { error: "Gagal menyimpan pesanan" },
      { status: 500 }
    );
  }
}
