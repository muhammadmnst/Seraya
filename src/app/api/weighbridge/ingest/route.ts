import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";

const WEIGHBRIDGE_OPERATOR_ROLES = [
  "DIREKTUR",
  "KEPALA_PRODUKSI",
  "PETUGAS_GUDANG",
];

const ingestSchema = z.object({
  ticket_number: z.string().trim().min(3, "Nomor tiket timbang wajib diisi"),
  do_id: z.string().trim().min(1, "Delivery Order wajib dipilih"),
  gross_weight_kg: z.coerce.number().positive("Berat bruto harus lebih dari 0"),
  tare_weight_kg: z.coerce.number().min(0, "Berat tara tidak boleh negatif"),
  scale_device_id: z.string().trim().min(2).default("WB-GATE-01"),
  initial_moisture_pct: z.coerce.number().min(0).max(100).default(58.0),
  raw_payload_json: z.record(z.string(), z.unknown()).optional(),
});

function verifyDeviceSecret(req: Request): boolean {
  const expected = process.env.WEIGHBRIDGE_DEVICE_SECRET;
  if (!expected) return false;

  const headerSecret =
    req.headers.get("x-device-secret") ??
    req.headers.get("x-weighbridge-key") ??
    (req.headers.get("authorization")?.startsWith("Bearer ")
      ? req.headers.get("authorization")!.slice(7).trim()
      : null);

  if (!headerSecret) return false;

  const a = Buffer.from(headerSecret);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const isDeviceAuth = verifyDeviceSecret(req);
  let recordedById: string | null = null;

  if (!isDeviceAuth) {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Autentikasi perangkat atau sesi operator diperlukan" },
        { status: 401 }
      );
    }
    if (!WEIGHBRIDGE_OPERATOR_ROLES.includes(session.role)) {
      return NextResponse.json(
        { error: "Role Anda tidak memiliki akses ke modul timbangan" },
        { status: 403 }
      );
    }
    recordedById = session.userId;
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid" }, { status: 400 });
  }

  const parsed = ingestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data timbangan tidak valid" },
      { status: 400 }
    );
  }

  const {
    ticket_number,
    do_id,
    gross_weight_kg,
    tare_weight_kg,
    scale_device_id,
    initial_moisture_pct,
    raw_payload_json,
  } = parsed.data;

  if (gross_weight_kg <= tare_weight_kg) {
    return NextResponse.json(
      { error: "Berat bruto (gross) harus lebih besar dari berat tara (tare)" },
      { status: 400 }
    );
  }

  // Server-side net weight computation (zero manual admin weight entry)
  const netWeightKg = Number((gross_weight_kg - tare_weight_kg).toFixed(3));

  try {
    const result = await prisma.$transaction(
      async (tx) => {
        const existingTicket = await tx.weighbridgeLog.findUnique({
          where: { ticket_number },
        });
        if (existingTicket) {
          return { duplicate: true as const, log: existingTicket };
        }

        const deliveryOrder = await tx.deliveryOrder.findUnique({
          where: { id: do_id },
          include: { supplier: true, weighbridge_log: true },
        });

        if (!deliveryOrder) {
          throw new Error("DO_NOT_FOUND");
        }
        if (deliveryOrder.weighbridge_log) {
          throw new Error("DO_ALREADY_WEIGHED");
        }
        if (!["APPROVED", "IN_TRANSIT"].includes(deliveryOrder.status)) {
          throw new Error("DO_INVALID_STATUS");
        }

        const varianceVsEstKg = Number(
          (netWeightKg - Number(deliveryOrder.estimated_weight_kg)).toFixed(3)
        );
        const rawMaterialCost = Number(
          (netWeightKg * Number(deliveryOrder.supplier.price_per_kg)).toFixed(2)
        );
        const transportCost = Number(
          (netWeightKg * Number(deliveryOrder.supplier.transport_rate)).toFixed(2)
        );

        const payloadJson: Prisma.InputJsonValue = (raw_payload_json ?? {
          source: isDeviceAuth ? "DEVICE" : "SIMULATOR",
          device: scale_device_id,
          gross_weight_kg,
          tare_weight_kg,
          net_weight_kg: netWeightKg,
          captured_at: new Date().toISOString(),
        }) as Prisma.InputJsonValue;

        const weighbridgeLog = await tx.weighbridgeLog.create({
          data: {
            ticket_number,
            do_id: deliveryOrder.id,
            supplier_id: deliveryOrder.supplier_id,
            gross_weight_kg,
            tare_weight_kg,
            net_weight_kg: netWeightKg,
            scale_device_id,
            is_auto_captured: true,
            raw_payload_json: payloadJson,
          },
        });

        const batchCode = `RM-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${ticket_number.slice(-4).toUpperCase()}`;

        const rawMaterialInput = await tx.rawMaterialInput.create({
          data: {
            batch_code: batchCode,
            supplier_id: deliveryOrder.supplier_id,
            do_id: deliveryOrder.id,
            weighbridge_log_id: weighbridgeLog.id,
            weight_kg: netWeightKg,
            variance_vs_est_kg: varianceVsEstKg,
            initial_moisture_pct,
            raw_material_cost: rawMaterialCost,
            transport_cost: transportCost,
            recorded_by_id: recordedById,
          },
        });

        await tx.inventoryMovement.create({
          data: {
            item_type: "RAW_JANGKOS",
            movement_type: "IN",
            quantity_kg: netWeightKg,
            reference_code: ticket_number,
            notes: `Penerimaan otomatis timbangan ${deliveryOrder.do_number} (${deliveryOrder.supplier.name})`,
          },
        });

        await tx.deliveryOrder.update({
          where: { id: deliveryOrder.id },
          data: { status: "COMPLETED" },
        });

        return {
          duplicate: false as const,
          weighbridgeLog,
          rawMaterialInput,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    if (result.duplicate) {
      return NextResponse.json(
        {
          message: "Tiket timbangan sudah tercatat sebelumnya (idempoten)",
          weighbridgeLog: result.log,
          idempotent: true,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        weighbridgeLog: result.weighbridgeLog,
        rawMaterialInput: result.rawMaterialInput,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "DO_NOT_FOUND") {
        return NextResponse.json(
          { error: "Delivery Order tidak ditemukan" },
          { status: 404 }
        );
      }
      if (err.message === "DO_ALREADY_WEIGHED") {
        return NextResponse.json(
          { error: "DO ini sudah memiliki log timbangan" },
          { status: 409 }
        );
      }
      if (err.message === "DO_INVALID_STATUS") {
        return NextResponse.json(
          { error: "DO harus berstatus APPROVED atau IN_TRANSIT untuk ditimbang" },
          { status: 400 }
        );
      }
    }
    return NextResponse.json(
      { error: "Gagal memproses data timbangan" },
      { status: 500 }
    );
  }
}
