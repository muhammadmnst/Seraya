import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";

const ORDER_WRITE_ROLES = ["DIREKTUR", "PEMASARAN", "ADMIN_KEUANGAN"];

const updateOrderSchema = z.object({
  order_status: z
    .enum(["DRAFT", "CONFIRMED", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED"])
    .optional(),
  payment_status: z.enum(["UNPAID", "PARTIAL", "PAID"]).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!ORDER_WRITE_ROLES.includes(session.role)) {
    return NextResponse.json(
      { error: "Role Anda tidak memiliki izin mengubah pesanan" },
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

  const parsed = updateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data update pesanan tidak valid" },
      { status: 400 }
    );
  }

  const order = await prisma.order.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ order });
}
