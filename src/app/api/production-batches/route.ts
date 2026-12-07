import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";
import { INTERNAL_ROLES } from "@/lib/auth";

const PRODUCTION_ROLES = ["DIREKTUR", "KEPALA_PRODUKSI", "PETUGAS_PRODUKSI"];

const createBatchSchema = z.object({
  raw_input_id: z.string().trim().min(1, "Bahan baku wajib dipilih"),
  product_id: z.string().trim().min(1, "Produk target wajib dipilih"),
  allocated_weight_kg: z.coerce.number().positive("Berat alokasi harus > 0 kg"),
  shrinkage_pct: z.coerce.number().min(0).max(95, "Susut harus 0–95%"),
  reject_weight_kg: z.coerce.number().min(0).default(0),
  labor_hours: z.coerce.number().min(0).default(0),
  operational_cost: z.coerce.number().min(0).default(0),
  qc_moisture_ok: z.boolean().default(false),
  qc_particle_ok: z.boolean().default(false),
  complete_now: z.boolean().default(false),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!INTERNAL_ROLES.includes(session.role)) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const batches = await prisma.productionBatch.findMany({
    include: {
      raw_input: {
        select: {
          batch_code: true,
          weight_kg: true,
          supplier: { select: { name: true } },
        },
      },
      product: { select: { sku: true, name: true, unit: true } },
      supervisor: { select: { name: true } },
    },
    orderBy: { created_at: "desc" },
  });

  return NextResponse.json({ batches });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!PRODUCTION_ROLES.includes(session.role)) {
    return NextResponse.json(
      { error: "Role Anda tidak memiliki akses membuat batch produksi" },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid" }, { status: 400 });
  }

  const parsed = createBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data batch produksi tidak valid" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const grossAfterShrink = d.allocated_weight_kg * (1 - d.shrinkage_pct / 100);
  const netOutputKg = Number(Math.max(0, grossAfterShrink - d.reject_weight_kg).toFixed(3));
  if (netOutputKg <= 0) {
    return NextResponse.json(
      { error: "Output bersih harus lebih besar dari 0 kg" },
      { status: 400 }
    );
  }

  if (d.complete_now && (!d.qc_moisture_ok || !d.qc_particle_ok)) {
    return NextResponse.json(
      { error: "QC Kadar Air dan QC Partikel harus lulus sebelum batch diselesaikan" },
      { status: 400 }
    );
  }

  const yieldPct = Number(((netOutputKg / d.allocated_weight_kg) * 100).toFixed(2));
  const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  const batchNumber = `PROD-${ymd}-${suffix}`;

  try {
    const batch = await prisma.$transaction(
      async (tx) => {
        const rawInput = await tx.rawMaterialInput.findUnique({
          where: { id: d.raw_input_id },
          include: {
            production_batches: {
              where: { status: { not: "REJECTED" } },
              select: { allocated_weight_kg: true },
            },
          },
        });

        if (!rawInput) {
          throw new Error("RAW_INPUT_NOT_FOUND");
        }

        const alreadyAllocated = rawInput.production_batches.reduce(
          (sum, b) => sum + Number(b.allocated_weight_kg),
          0
        );
        const remainingRaw = Number(rawInput.weight_kg) - alreadyAllocated;
        if (d.allocated_weight_kg > remainingRaw) {
          throw new Error(`INSUFFICIENT_RAW:${remainingRaw.toFixed(2)}`);
        }

        const rawUnitCost =
          (Number(rawInput.raw_material_cost) + Number(rawInput.transport_cost)) /
          Math.max(1, Number(rawInput.weight_kg));
        const allocatedRawCost = rawUnitCost * d.allocated_weight_kg;
        const hppPerUnit = Number(
          ((allocatedRawCost + d.operational_cost) / netOutputKg).toFixed(2)
        );

        const status = d.complete_now ? "COMPLETED" : "QC_PENDING";

        const created = await tx.productionBatch.create({
          data: {
            batch_number: batchNumber,
            raw_input_id: d.raw_input_id,
            product_id: d.product_id,
            allocated_weight_kg: d.allocated_weight_kg,
            shrinkage_pct: d.shrinkage_pct,
            net_output_kg: netOutputKg,
            reject_weight_kg: d.reject_weight_kg,
            yield_pct: yieldPct,
            labor_hours: d.labor_hours,
            operational_cost: d.operational_cost,
            calculated_hpp_per_unit: hppPerUnit,
            qc_moisture_ok: d.qc_moisture_ok,
            qc_particle_ok: d.qc_particle_ok,
            status,
            supervisor_id: session.userId,
          },
        });

        await tx.inventoryMovement.create({
          data: {
            item_type: "RAW_JANGKOS",
            movement_type: "OUT",
            quantity_kg: d.allocated_weight_kg,
            reference_code: batchNumber,
            notes: `Alokasi bahan baku dari ${rawInput.batch_code} ke produksi`,
          },
        });

        if (status === "COMPLETED") {
          await tx.inventoryMovement.create({
            data: {
              item_type: "FINISHED_GOOD",
              product_id: d.product_id,
              movement_type: "IN",
              quantity_kg: netOutputKg,
              reference_code: batchNumber,
              notes: `Hasil produksi lolos QC batch ${batchNumber}`,
            },
          });
        }

        return created;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    return NextResponse.json({ batch }, { status: 201 });
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "RAW_INPUT_NOT_FOUND") {
        return NextResponse.json(
          { error: "Batch bahan baku tidak ditemukan" },
          { status: 404 }
        );
      }
      if (err.message.startsWith("INSUFFICIENT_RAW:")) {
        const rem = err.message.split(":")[1];
        return NextResponse.json(
          { error: `Sisa bahan baku pada batch ini hanya ${rem} kg` },
          { status: 400 }
        );
      }
    }
    return NextResponse.json(
      { error: "Gagal menyimpan batch produksi" },
      { status: 500 }
    );
  }
}
