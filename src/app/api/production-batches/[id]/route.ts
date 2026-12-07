import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";

const QC_ROLES = ["DIREKTUR", "KEPALA_PRODUKSI", "PETUGAS_PRODUKSI"];

const updateBatchSchema = z.object({
  action: z.enum(["COMPLETE", "REJECT"]),
  qc_moisture_ok: z.boolean(),
  qc_particle_ok: z.boolean(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!QC_ROLES.includes(session.role)) {
    return NextResponse.json(
      { error: "Role Anda tidak memiliki izin menyelesaikan QC produksi" },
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

  const parsed = updateBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Payload QC tidak valid" },
      { status: 400 }
    );
  }

  if (
    parsed.data.action === "COMPLETE" &&
    (!parsed.data.qc_moisture_ok || !parsed.data.qc_particle_ok)
  ) {
    return NextResponse.json(
      { error: "Checklist QC Kadar Air dan Partikel wajib dicentang untuk menyelesaikan batch" },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.productionBatch.findUnique({ where: { id } });
        if (!existing) throw new Error("NOT_FOUND");
        if (["COMPLETED", "REJECTED"].includes(existing.status)) {
          throw new Error("ALREADY_FINAL");
        }

        const nextStatus = parsed.data.action === "COMPLETE" ? "COMPLETED" : "REJECTED";
        const batch = await tx.productionBatch.update({
          where: { id },
          data: {
            qc_moisture_ok: parsed.data.qc_moisture_ok,
            qc_particle_ok: parsed.data.qc_particle_ok,
            status: nextStatus,
          },
        });

        if (nextStatus === "COMPLETED") {
          await tx.inventoryMovement.create({
            data: {
              item_type: "FINISHED_GOOD",
              product_id: existing.product_id,
              movement_type: "IN",
              quantity_kg: existing.net_output_kg,
              reference_code: existing.batch_number,
              notes: `Hasil produksi lolos QC batch ${existing.batch_number}`,
            },
          });
        }

        return batch;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    return NextResponse.json({ batch: updated });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "NOT_FOUND") {
        return NextResponse.json({ error: "Batch produksi tidak ditemukan" }, { status: 404 });
      }
      if (err.message === "ALREADY_FINAL") {
        return NextResponse.json({ error: "Batch produksi sudah berstatus final" }, { status: 400 });
      }
    }
    return NextResponse.json({ error: "Gagal memperbarui QC batch" }, { status: 500 });
  }
}
