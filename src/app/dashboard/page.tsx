import Link from "next/link";
import { INTERNAL_ROLES } from "@/lib/auth";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { ExecutiveCharts } from "@/components/dashboard/ExecutiveCharts";
import { Users, Truck, Scale, Factory, Warehouse, Receipt } from "lucide-react";

const ROLE_LABELS: Record<string, string> = {
  DIREKTUR: "Direktur Utama",
  KEPALA_PRODUKSI: "Kepala Produksi",
  PETUGAS_PRODUKSI: "Petugas Produksi",
  PETUGAS_GUDANG: "Petugas Gudang",
  PEMASARAN: "Tim Pemasaran",
  ADMIN_KEUANGAN: "Admin Keuangan",
};

const QUICK_MODULES = [
  { href: "/dashboard/master-data", title: "Master Data Mitra", icon: Users },
  { href: "/dashboard/delivery-orders", title: "Delivery Order (DO)", icon: Truck },
  { href: "/dashboard/weighbridge", title: "Timbangan Otomatis", icon: Scale },
  { href: "/dashboard/production", title: "Produksi & QC (IPO)", icon: Factory },
  { href: "/dashboard/inventory", title: "Inventori & Gudang", icon: Warehouse },
  { href: "/dashboard/sales", title: "Penjualan & Biaya", icon: Receipt },
];

const fmtNum = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(n);

const fmtRp = (n: number) =>
  `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n)}`;

export default async function DashboardPage() {
  const session = await requireRole(INTERNAL_ROLES);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const [rawInputs, batches, products, orders, expenses] = await Promise.all([
    prisma.rawMaterialInput.findMany({
      select: { weight_kg: true, raw_material_cost: true, transport_cost: true },
    }),
    prisma.productionBatch.findMany({
      select: {
        batch_number: true,
        product_id: true,
        allocated_weight_kg: true,
        net_output_kg: true,
        yield_pct: true,
        created_at: true,
      },
      orderBy: { created_at: "asc" },
    }),
    prisma.product.findMany({
      select: { id: true, name: true, target_segment: true },
      orderBy: { name: "asc" },
    }),
    prisma.order.findMany({ select: { total_price: true } }),
    prisma.operationalExpense.findMany({ select: { amount: true } }),
  ]);

  const totalRawKg = rawInputs.reduce((s, r) => s + Number(r.weight_kg), 0);
  const totalRawCost = rawInputs.reduce(
    (s, r) => s + Number(r.raw_material_cost) + Number(r.transport_cost),
    0
  );
  const totalOutputKg = batches.reduce((s, b) => s + Number(b.net_output_kg), 0);
  const avgYield =
    batches.length > 0
      ? batches.reduce((s, b) => s + Number(b.yield_pct), 0) / batches.length
      : 0;
  const totalRevenue = orders.reduce((s, o) => s + Number(o.total_price), 0);
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);

  const productRealization = products.map((p) => {
    const productBatches = batches.filter((b) => b.product_id === p.id);
    const realisasiKg = productBatches.reduce((s, b) => s + Number(b.net_output_kg), 0);
    const targetKg = productBatches.reduce((s, b) => s + Number(b.allocated_weight_kg) * 0.5, 0);
    return {
      produk: p.name,
      kategori: p.target_segment,
      targetKg,
      realisasiKg,
    };
  });

  const dayMap = new Map<string, { hari: string; kompos: number; mulsa: number; mediaTanam: number; briket: number }>();
  for (let i = 0; i < 30; i++) {
    const d = new Date(thirtyDaysAgo);
    d.setDate(thirtyDaysAgo.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
    dayMap.set(key, { hari: label, kompos: 0, mulsa: 0, mediaTanam: 0, briket: 0 });
  }

  const productNameById = new Map(products.map((p) => [p.id, p.name.toLowerCase()]));
  for (const b of batches) {
    const key = b.created_at.toISOString().slice(0, 10);
    const entry = dayMap.get(key);
    if (!entry) continue;
    const pName = productNameById.get(b.product_id) ?? "";
    const out = Number(b.net_output_kg);
    if (pName.includes("kompos")) entry.kompos += out;
    else if (pName.includes("mulsa")) entry.mulsa += out;
    else if (pName.includes("media")) entry.mediaTanam += out;
    else if (pName.includes("briket")) entry.briket += out;
  }

  const dailyTrend = Array.from(dayMap.values());

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-6">
        <h1 className="font-[family-name:var(--font-jakarta)] text-xl font-semibold text-[#0F172A]">
          Dashboard Eksekutif — {session.name}
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Peran aktif:{" "}
          <span className="font-medium text-[#0F4C3A]">
            {ROLE_LABELS[session.role] ?? session.role}
          </span>
          . Ringkasan kinerja operasional & finansial PT SERAYA JANGKOS.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[#475569]">
            Total Jangkos Diterima
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#0F172A] tabular-nums">
            {fmtNum(totalRawKg)} kg
          </p>
          <p className="mt-1 text-xs text-[#52796F]">Otomatis dari WeighbridgeLogs</p>
        </div>

        <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[#475569]">
            Output Produksi & Rendemen
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#0F4C3A] tabular-nums">
            {fmtNum(totalOutputKg)} kg
          </p>
          <p className="mt-1 text-xs text-[#475569] tabular-nums">
            Rata-rata rendemen: {fmtNum(avgYield)}%
          </p>
        </div>

        <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[#475569]">
            Total Penjualan B2B/B2C
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#0F4C3A] tabular-nums">
            {fmtRp(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#475569]">{orders.length} pesanan tercatat</p>
        </div>

        <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[#475569]">
            Biaya Operasional
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#B45309] tabular-nums">
            {fmtRp(totalExpenses)}
          </p>
          <p className="mt-1 text-xs text-[#475569]">Termasuk K3/APD & insentif KPI</p>
        </div>
      </div>

      {/* Charts */}
      <ExecutiveCharts productRealization={productRealization} dailyTrend={dailyTrend} />

      {/* Quick Links */}
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {QUICK_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className="flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white p-3.5 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#0F4C3A] hover:text-[#0F4C3A]"
            >
              <Icon className="h-4 w-4 shrink-0 text-[#0F4C3A]" />
              <span className="truncate">{mod.title}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
