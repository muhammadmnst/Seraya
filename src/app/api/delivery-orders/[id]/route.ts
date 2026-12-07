import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";

const INTERNAL_DO_ROLES = ["DIREKTUR", "KEPALA_PRODUKSI", "PETUGAS_GUDANG"];

const supplierRescheduleSchema = z.object({
  action: z.literal("RESCHEDULE"),
  reschedule_reason: z
    .string()
    .trim()
    .min(5, "Alasan reschedule minimal 5 karakter"),
  requested_date: z.string().optional(),
});

const internalActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("APPROVE"),
    scheduled_slot: z.string().trim().min(3, "Slot jadwal wajib diisi"),
    requested_date: z.string().optional(),
  }),
  z.object({
    action: z.literal("REJECT"),
  }),
  z.object({
    action: z.literal("IN_TRANSIT"),
  }),
]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.deliveryOrder.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { error: "Delivery Order tidak ditemukan" },
      { status: 404 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid" }, { status: 400 });
  }

  if (session.role === "SUPPLIER") {
    if (!session.supplierId || existing.supplier_id !== session.supplierId) {
      return NextResponse.json(
        { error: "Anda tidak berhak mengubah DO milik pemasok lain" },
        { status: 403 }
      );
    }

    const parsed = supplierRescheduleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Permintaan reschedule tidak valid" },
        { status: 400 }
      );
    }

    if (!["REQUESTED", "APPROVED"].includes(existing.status)) {
      return NextResponse.json(
        { error: "Reschedule hanya dapat diajukan untuk DO berstatus REQUESTED atau APPROVED" },
        { status: 400 }
      );
    }

    const nextDate = parsed.data.requested_date
      ? new Date(parsed.data.requested_date)
      : existing.requested_date;

    const updated = await prisma.deliveryOrder.update({
      where: { id },
      data: {
        status: "RESCHEDULE_REQUESTED",
        reschedule_reason: parsed.data.reschedule_reason,
        requested_date: nextDate,
      },
    });

    return NextResponse.json({ deliveryOrder: updated });
  }

  if (!INTERNAL_DO_ROLES.includes(session.role)) {
    return NextResponse.json(
      { error: "Role Anda tidak memiliki izin mengelola status DO" },
      { status: 403 }
    );
  }

  const parsed = internalActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Aksi DO tidak valid" },
      { status: 400 }
    );
  }

  if (parsed.data.action === "APPROVE") {
    if (!["REQUESTED", "RESCHEDULE_REQUESTED"].includes(existing.status)) {
      return NextResponse.json(
        { error: "Hanya DO berstatus REQUESTED atau RESCHEDULE_REQUESTED yang dapat disetujui" },
        { status: 400 }
      );
    }

    const nextDate = parsed.data.requested_date
      ? new Date(parsed.data.requested_date)
      : existing.requested_date;

    const updated = await prisma.deliveryOrder.update({
      where: { id },
      data: {
        status: "APPROVED",
        scheduled_slot: parsed.data.scheduled_slot,
        requested_date: nextDate,
        approved_by_id: session.userId,
      },
    });
    return NextResponse.json({ deliveryOrder: updated });
  }

  if (parsed.data.action === "REJECT") {
    if (!["REQUESTED", "RESCHEDULE_REQUESTED"].includes(existing.status)) {
      return NextResponse.json(
        { error: "Hanya DO berstatus REQUESTED atau RESCHEDULE_REQUESTED yang dapat ditolak" },
        { status: 400 }
      );
    }
    const updated = await prisma.deliveryOrder.update({
      where: { id },
      data: {
        status: "REJECTED",
        approved_by_id: session.userId,
      },
    });
    return NextResponse.json({ deliveryOrder: updated });
  }

  // IN_TRANSIT
  if (existing.status !== "APPROVED") {
    return NextResponse.json(
      { error: "Hanya DO berstatus APPROVED yang dapat ditandai IN_TRANSIT" },
      { status: 400 }
    );
  }

  const updated = await prisma.deliveryOrder.update({
    where: { id },
    data: { status: "IN_TRANSIT" },
  });
  return NextResponse.json({ deliveryOrder: updated });
}
