"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Download,
  Printer,
  Scale,
  Factory,
  Warehouse,
  Receipt,
} from "lucide-react";

export type WeighbridgeReportRow = {
  id: string;
  ticketNumber: string;
  supplierName: string;
  vehiclePlate: string;
  grossKg: number;
  tareKg: number;
  netKg: number;
  weighedAt: string;
};

export type ProductionReportRow = {
  id: string;
  batchNumber: string;
  productName: string;
  inputKg: number;
  outputKg: number;
  shrinkagePct: number;
  yieldPct: number;
  hppPerKg: number;
  createdAt: string;
};

export type InventoryReportRow = {
  id: string;
  itemName: string;
  movementType: string;
  quantityKg: number;
  referenceNote: string;
  createdAt: string;
};

export type OrderReportRow = {
  id: string;
  orderNumber: string;
  customerName: string;
  productName: string;
  quantityKg: number;
  totalPrice: number;
  status: string;
  createdAt: string;
};

export type ExpenseReportRow = {
  id: string;
  category: string;
  description: string;
  amount: number;
  expenseDate: string;
};

const fmtKg = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(n);

const fmtRp = (n: number) =>
  `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n)}`;

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export function ReportsClient({
  initialMode,
  initialDate,
  initialStart,
  initialEnd,
  initialSupplierId,
  initialCustomerId,
  initialProductId,
  suppliers,
  customers,
  products,
  kpi,
  weighbridgeRows,
  productionRows,
  inventoryRows,
  orderRows,
  expenseRows,
}: {
  initialMode: "range" | "single";
  initialDate: string;
  initialStart: string;
  initialEnd: string;
  initialSupplierId: string;
  initialCustomerId: string;
  initialProductId: string;
  suppliers: { id: string; name: string }[];
  customers: { id: string; name: string }[];
  products: { id: string; name: string }[];
  kpi: {
    totalRawKg: number;
    totalOutputKg: number;
    avgYieldPct: number;
    totalSalesRp: number;
    totalCostRp: number;
    grossMarginRp: number;
  };
  weighbridgeRows: WeighbridgeReportRow[];
  productionRows: ProductionReportRow[];
  inventoryRows: InventoryReportRow[];
  orderRows: OrderReportRow[];
  expenseRows: ExpenseReportRow[];
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"range" | "single">(initialMode);
  const [singleDate, setSingleDate] = useState(initialDate);
  const [startDate, setStartDate] = useState(initialStart);
  const [endDate, setEndDate] = useState(initialEnd);
  const [supplierId, setSupplierId] = useState(initialSupplierId);
  const [customerId, setCustomerId] = useState(initialCustomerId);
  const [productId, setProductId] = useState(initialProductId);
  const [activeTab, setActiveTab] = useState<
    "raw" | "production" | "inventory" | "finance"
  >("raw");

  function applyFilter(
    nextMode: "range" | "single",
    nextSingle: string,
    nextStart: string,
    nextEnd: string,
    nextSupplier = supplierId,
    nextCustomer = customerId,
    nextProduct = productId
  ) {
    const params = new URLSearchParams();
    params.set("mode", nextMode);
    if (nextMode === "single") {
      params.set("date", nextSingle);
    } else {
      params.set("start", nextStart);
      params.set("end", nextEnd);
    }
    if (nextSupplier) params.set("supplierId", nextSupplier);
    if (nextCustomer) params.set("customerId", nextCustomer);
    if (nextProduct) params.set("productId", nextProduct);
    router.push(`/dashboard/reports?${params.toString()}`);
  }

  function handleResetFilters() {
    setSupplierId("");
    setCustomerId("");
    setProductId("");
    applyFilter(mode, singleDate, startDate, endDate, "", "", "");
  }

  function applyPreset(days: number) {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (days - 1));
    const s = start.toISOString().slice(0, 10);
    const e = end.toISOString().slice(0, 10);
    setMode("range");
    setStartDate(s);
    setEndDate(e);
    applyFilter("range", singleDate, s, e);
  }

  function handleExportCsv() {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];
    let filename = "laporan-seraya.csv";

    if (activeTab === "raw") {
      filename = "laporan-penerimaan-jangkos.csv";
      headers = ["No Tiket", "Supplier", "Plat", "Bruto (kg)", "Tara (kg)", "Neto (kg)", "Tanggal"];
      rows = weighbridgeRows.map((r) => [
        r.ticketNumber,
        r.supplierName,
        r.vehiclePlate,
        r.grossKg,
        r.tareKg,
        r.netKg,
        fmtDate(r.weighedAt),
      ]);
    } else if (activeTab === "production") {
      filename = "laporan-produksi-hpp.csv";
      headers = [
        "No Batch",
        "Produk",
        "Input (kg)",
        "Output (kg)",
        "Susut (%)",
        "Rendemen (%)",
        "HPP/kg (Rp)",
        "Tanggal",
      ];
      rows = productionRows.map((r) => [
        r.batchNumber,
        r.productName,
        r.inputKg,
        r.outputKg,
        r.shrinkagePct,
        r.yieldPct,
        r.hppPerKg,
        fmtDate(r.createdAt),
      ]);
    } else if (activeTab === "inventory") {
      filename = "laporan-mutasi-stok.csv";
      headers = ["Item", "Tipe Mutasi", "Jumlah (kg)", "Keterangan", "Tanggal"];
      rows = inventoryRows.map((r) => [
        r.itemName,
        r.movementType,
        r.quantityKg,
        r.referenceNote,
        fmtDate(r.createdAt),
      ]);
    } else {
      filename = "laporan-penjualan.csv";
      headers = ["No Order", "Pelanggan", "Produk", "Qty (kg)", "Total (Rp)", "Status", "Tanggal"];
      rows = orderRows.map((r) => [
        r.orderNumber,
        r.customerName,
        r.productName,
        r.quantityKg,
        r.totalPrice,
        r.status,
        fmtDate(r.createdAt),
      ]);
    }

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Filter & Export Bar */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 print:hidden">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#475569]">Mode Filter</label>
              <div className="mt-1 inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
                <button
                  type="button"
                  onClick={() => setMode("range")}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mode === "range"
                      ? "bg-[#0F4C3A] text-white"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  Rentang Tanggal
                </button>
                <button
                  type="button"
                  onClick={() => setMode("single")}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mode === "single"
                      ? "bg-[#0F4C3A] text-white"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  Tanggal Tunggal
                </button>
              </div>
            </div>

            {mode === "single" ? (
              <div>
                <label className="block text-xs font-semibold text-[#475569]">Pilih Tanggal</label>
                <input
                  type="date"
                  value={singleDate}
                  onChange={(e) => setSingleDate(e.target.value)}
                  className="mt-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#0F4C3A] focus:outline-none"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#475569]">Dari Tanggal</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569]">Sampai Tanggal</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => applyFilter(mode, singleDate, startDate, endDate)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F4C3A] px-4 text-sm font-semibold text-white hover:bg-[#0B3B2D]"
            >
              <Calendar className="h-4 w-4" />
              <span>Terapkan</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset(1)}
                className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold text-[#475569] hover:bg-slate-50"
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={() => applyPreset(7)}
                className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold text-[#475569] hover:bg-slate-50"
              >
                7 Hari
              </button>
              <button
                type="button"
                onClick={() => applyPreset(30)}
                className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold text-[#475569] hover:bg-slate-50"
              >
                30 Hari
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-[#0F4C3A]" />
              <span>Unduh CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              <Printer className="h-4 w-4 text-[#0F4C3A]" />
              <span>Cetak</span>
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 border-t border-[#E2E8F0] pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-[#475569]">Supplier PKS</label>
            <select
              value={supplierId}
              onChange={(e) => {
                setSupplierId(e.target.value);
                applyFilter(mode, singleDate, startDate, endDate, e.target.value, customerId, productId);
              }}
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#0F4C3A] focus:outline-none"
            >
              <option value="">Semua Supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569]">Customer</label>
            <select
              value={customerId}
              onChange={(e) => {
                setCustomerId(e.target.value);
                applyFilter(mode, singleDate, startDate, endDate, supplierId, e.target.value, productId);
              }}
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#0F4C3A] focus:outline-none"
            >
              <option value="">Semua Customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569]">Produk</label>
            <select
              value={productId}
              onChange={(e) => {
                setProductId(e.target.value);
                applyFilter(mode, singleDate, startDate, endDate, supplierId, customerId, e.target.value);
              }}
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#0F4C3A] focus:outline-none"
            >
              <option value="">Semua Produk</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#E2E8F0] px-3.5 text-xs font-semibold text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]"
            >
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[#475569]">
            Jangkos Masuk (Periode)
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#0F172A]">
            {fmtKg(kpi.totalRawKg)} kg
          </p>
          <p className="mt-1 text-xs text-[#52796F]">{weighbridgeRows.length} tiket timbangan</p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[#475569]">
            Output Produksi &amp; Rendemen
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#0F4C3A]">
            {fmtKg(kpi.totalOutputKg)} kg
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#475569]">
            Rata-rata rendemen: {kpi.avgYieldPct.toFixed(1)}%
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[#475569]">
            Total Penjualan
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#0F172A]">
            {fmtRp(kpi.totalSalesRp)}
          </p>
          <p className="mt-1 text-xs text-[#475569]">{orderRows.length} pesanan tercatat</p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[#475569]">
            Estimasi Margin Kotor
          </p>
          <p
            className={`mt-2 text-2xl font-semibold tabular-nums ${
              kpi.grossMarginRp >= 0 ? "text-[#0F4C3A]" : "text-red-700"
            }`}
          >
            {fmtRp(kpi.grossMarginRp)}
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#475569]">
            Total biaya: {fmtRp(kpi.totalCostRp)}
          </p>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex flex-wrap gap-2 print:hidden">
        {[
          { key: "raw", label: "Penerimaan Bahan Baku", icon: Scale },
          { key: "production", label: "Produksi & HPP (IPO)", icon: Factory },
          { key: "inventory", label: "Mutasi Stok", icon: Warehouse },
          { key: "finance", label: "Penjualan & Biaya", icon: Receipt },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
                active
                  ? "bg-[#0F4C3A] text-white"
                  : "border border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Report Table Content */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        {activeTab === "raw" && (
          <div className="overflow-x-auto">
            <h2 className="mb-3 font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
              Laporan Penerimaan Bahan Baku (Timbangan)
            </h2>
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#0F4C3A] text-white">
                  <th className="rounded-tl-lg px-3 py-2.5 font-semibold">No. Tiket</th>
                  <th className="px-3 py-2.5 font-semibold">Supplier PKS</th>
                  <th className="px-3 py-2.5 font-semibold">No. Polisi</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Bruto (kg)</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Tara (kg)</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Neto (kg)</th>
                  <th className="rounded-tr-lg px-3 py-2.5 font-semibold">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {weighbridgeRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-3 py-6 text-center text-[#475569]">
                      Tidak ada data timbangan pada periode ini.
                    </td>
                  </tr>
                ) : (
                  weighbridgeRows.map((r, idx) => (
                    <tr key={r.id} className={idx % 2 === 1 ? "bg-[#F4F7F5]" : "bg-white"}>
                      <td className="px-3 py-2.5 font-medium text-[#0F172A]">{r.ticketNumber}</td>
                      <td className="px-3 py-2.5 text-[#475569]">{r.supplierName}</td>
                      <td className="px-3 py-2.5 text-[#475569]">{r.vehiclePlate}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{fmtKg(r.grossKg)}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{fmtKg(r.tareKg)}</td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-[#0F4C3A]">
                        {fmtKg(r.netKg)}
                      </td>
                      <td className="px-3 py-2.5 text-[#475569]">{fmtDate(r.weighedAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "production" && (
          <div className="overflow-x-auto">
            <h2 className="mb-3 font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
              Laporan Produksi, Susut &amp; HPP (IPO)
            </h2>
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#0F4C3A] text-white">
                  <th className="rounded-tl-lg px-3 py-2.5 font-semibold">No. Batch</th>
                  <th className="px-3 py-2.5 font-semibold">Produk</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Input (kg)</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Output (kg)</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Susut (%)</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Rendemen (%)</th>
                  <th className="px-3 py-2.5 text-right font-semibold">HPP / kg</th>
                  <th className="rounded-tr-lg px-3 py-2.5 font-semibold">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {productionRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-3 py-6 text-center text-[#475569]">
                      Tidak ada batch produksi pada periode ini.
                    </td>
                  </tr>
                ) : (
                  productionRows.map((r, idx) => (
                    <tr key={r.id} className={idx % 2 === 1 ? "bg-[#F4F7F5]" : "bg-white"}>
                      <td className="px-3 py-2.5 font-medium text-[#0F172A]">{r.batchNumber}</td>
                      <td className="px-3 py-2.5 text-[#475569]">{r.productName}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{fmtKg(r.inputKg)}</td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-[#0F4C3A]">
                        {fmtKg(r.outputKg)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-[#B45309]">
                        {r.shrinkagePct.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-[#0F4C3A]">
                        {r.yieldPct.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{fmtRp(r.hppPerKg)}</td>
                      <td className="px-3 py-2.5 text-[#475569]">{fmtDate(r.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "inventory" && (
          <div className="overflow-x-auto">
            <h2 className="mb-3 font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
              Laporan Mutasi Stok &amp; Inventori
            </h2>
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#0F4C3A] text-white">
                  <th className="rounded-tl-lg px-3 py-2.5 font-semibold">Item / Produk</th>
                  <th className="px-3 py-2.5 font-semibold">Tipe Mutasi</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Jumlah (kg)</th>
                  <th className="px-3 py-2.5 font-semibold">Keterangan</th>
                  <th className="rounded-tr-lg px-3 py-2.5 font-semibold">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {inventoryRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-[#475569]">
                      Tidak ada mutasi stok pada periode ini.
                    </td>
                  </tr>
                ) : (
                  inventoryRows.map((r, idx) => (
                    <tr key={r.id} className={idx % 2 === 1 ? "bg-[#F4F7F5]" : "bg-white"}>
                      <td className="px-3 py-2.5 font-medium text-[#0F172A]">{r.itemName}</td>
                      <td className="px-3 py-2.5">
                        <span className="rounded-full bg-[#0F4C3A]/10 px-2 py-0.5 text-xs font-semibold text-[#0F4C3A]">
                          {r.movementType}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums">
                        {fmtKg(r.quantityKg)}
                      </td>
                      <td className="px-3 py-2.5 text-[#475569]">{r.referenceNote}</td>
                      <td className="px-3 py-2.5 text-[#475569]">{fmtDate(r.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "finance" && (
          <div className="space-y-6">
            <div className="overflow-x-auto">
              <h2 className="mb-3 font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
                Laporan Penjualan B2B/B2C
              </h2>
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[#0F4C3A] text-white">
                    <th className="rounded-tl-lg px-3 py-2.5 font-semibold">No. Order</th>
                    <th className="px-3 py-2.5 font-semibold">Pelanggan</th>
                    <th className="px-3 py-2.5 font-semibold">Produk</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Qty (kg)</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Total (Rp)</th>
                    <th className="px-3 py-2.5 font-semibold">Status</th>
                    <th className="rounded-tr-lg px-3 py-2.5 font-semibold">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {orderRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-3 py-6 text-center text-[#475569]">
                        Tidak ada transaksi penjualan pada periode ini.
                      </td>
                    </tr>
                  ) : (
                    orderRows.map((r, idx) => (
                      <tr key={r.id} className={idx % 2 === 1 ? "bg-[#F4F7F5]" : "bg-white"}>
                        <td className="px-3 py-2.5 font-medium text-[#0F172A]">{r.orderNumber}</td>
                        <td className="px-3 py-2.5 text-[#475569]">{r.customerName}</td>
                        <td className="px-3 py-2.5 text-[#475569]">{r.productName}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums">{fmtKg(r.quantityKg)}</td>
                        <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-[#0F4C3A]">
                          {fmtRp(r.totalPrice)}
                        </td>
                        <td className="px-3 py-2.5 text-xs font-semibold text-[#0F172A]">{r.status}</td>
                        <td className="px-3 py-2.5 text-[#475569]">{fmtDate(r.createdAt)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="overflow-x-auto">
              <h2 className="mb-3 font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
                Rincian Biaya Operasional
              </h2>
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[#0F4C3A] text-white">
                    <th className="rounded-tl-lg px-3 py-2.5 font-semibold">Kategori</th>
                    <th className="px-3 py-2.5 font-semibold">Keterangan</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Nominal (Rp)</th>
                    <th className="rounded-tr-lg px-3 py-2.5 font-semibold">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {expenseRows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-[#475569]">
                        Tidak ada biaya operasional pada periode ini.
                      </td>
                    </tr>
                  ) : (
                    expenseRows.map((r, idx) => (
                      <tr key={r.id} className={idx % 2 === 1 ? "bg-[#F4F7F5]" : "bg-white"}>
                        <td className="px-3 py-2.5 font-medium text-[#0F172A]">{r.category}</td>
                        <td className="px-3 py-2.5 text-[#475569]">{r.description}</td>
                        <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-[#B45309]">
                          {fmtRp(r.amount)}
                        </td>
                        <td className="px-3 py-2.5 text-[#475569]">{fmtDate(r.expenseDate)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
