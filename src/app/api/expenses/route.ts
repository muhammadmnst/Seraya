import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/dal";
import { INTERNAL_ROLES } from "@/lib/auth";

const EXPENSE_WRITE_ROLES = ["DIREKTUR", "ADMIN_KEUANGAN", "KEPALA_PRODUKSI"];

const createExpenseSchema = z.object({
  category: z.enum([
    "VARIABLE_PRODUCTION",
    "VARIABLE_LOGISTICS",
    "FIXED_SALARY",
    "FIXED_DEPRECIATION",
    "COMPLIANCE_K3_APD",
    "KPI_INCENTIVE",
  ]),
  description: z.string().trim().min(3, "Deskripsi biaya wajib diisi"),
  amount: z.coerce.number().positive("Nominal biaya harus lebih dari 0"),
  expense_date: z.string().min(1, "Tanggal biaya wajib diisi"),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!INTERNAL_ROLES.includes(session.role)) {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  const expenses = await prisma.operationalExpense.findMany({
    include: { recorded_by: { select: { name: true } } },
    orderBy: { expense_date: "desc" },
  });

  return NextResponse.json({ expenses });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak valid" }, { status: 401 });
  }
  if (!EXPENSE_WRITE_ROLES.includes(session.role)) {
    return NextResponse.json(
      { error: "Role Anda tidak memiliki izin mencatat biaya operasional" },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid" }, { status: 400 });
  }

  const parsed = createExpenseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data biaya tidak valid" },
      { status: 400 }
    );
  }

  const expenseDate = new Date(parsed.data.expense_date);
  if (Number.isNaN(expenseDate.getTime())) {
    return NextResponse.json({ error: "Format tanggal tidak valid" }, { status: 400 });
  }

  const expense = await prisma.operationalExpense.create({
    data: {
      category: parsed.data.category,
      description: parsed.data.description,
      amount: parsed.data.amount,
      expense_date: expenseDate,
      recorded_by_id: session.userId,
    },
  });

  return NextResponse.json({ expense }, { status: 201 });
}
