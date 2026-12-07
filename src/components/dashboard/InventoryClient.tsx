"use client";

import { useState } from "react";
import { Warehouse, Package } from "lucide-react";

type ProductStock = {
  id: string;
  sku: string;
  name: string;
  stock_kg: number;
};

type MovementRow = {
  id: string;
  item_type: string;
  product_name: string;
  movement_type: string;
  quantity_kg: number;
  reference_code: string;
  notes: string;
  created_at: string;
};

const fmtNum = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);

const fmtDateTime = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));

export function InventoryClient({
  rawStockKg,
  productStocks,
  movements,
}: {
  rawStockKg: number;
  productStocks: ProductStock[];
  movements: MovementRow[];
}) {
  const [filter, setFilter] = useState<"ALL" | "RAW_JANGKOS" | "FINISHED_GOOD">("ALL");

  const visible =
    filter === "ALL" ? movements : movements.filter((m) => m.item_type === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-semibold text-[#0F172A]">
          Inventori & Gudang Otomatis
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Saldo stok bahan baku jangkos dan produk jadi diperbarui otomatis dari timbangan,
          produksi, dan pengiriman pesanan.
        </p>
      </div>

      {/* Stock Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-lg border border-[#0F4C3A]/30 bg-[#0F4C3A] p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-white/80">
              Stok Bahan Baku
            </span>
            <Warehouse className="h-4 w-4 text-white/80" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {fmtNum(rawStockKg)} kg
          </p>
          <p className="mt-1 text-xs text-white/75">Jangkos Sawit (RAW_JANGKOS)</p>
        </div>

        {productStocks.map((p) => (
          <div
            key={p.id}
            className="rounded-lg border border-[#E2E8F0] bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#52796F]">{p.sku}</span>
              <Package className="h-4 w-4 text-[#52796F]" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-[#0F172A] tabular-nums">
              {fmtNum(p.stock_kg)} kg
            </p>
            <p className="mt-1 text-xs text-[#475569]">{p.name}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(["ALL", "RAW_JANGKOS", "FINISHED_GOOD"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-medium ${
              filter === f
                ? "border-[#0F4C3A] bg-[#0F4C3A] text-white"
                : "border-[#E2E8F0] bg-white text-[#475569]"
            }`}
          >
            {f === "ALL" ? `Semua Mutasi (${movements.length})` : f}
          </button>
        ))}
      </div>

      {/* Movement Ledger */}
      <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#475569]">
            <tr>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Item / Produk</th>
              <th className="px-4 py-3">Jenis</th>
              <th className="px-4 py-3 text-right">Kuantitas (kg)</th>
              <th className="px-4 py-3">Referensi</th>
              <th className="px-4 py-3">Catatan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#475569]">
                  Belum ada mutasi stok tercatat.
                </td>
              </tr>
            ) : (
              visible.map((m) => (
                <tr key={m.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    {fmtDateTime(m.created_at)}
                  </td>
                  <td className="px-4 py-3 text-xs">{m.item_type}</td>
                  <td className="px-4 py-3 font-medium text-[#0F172A]">
                    {m.product_name}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span
                      className={`inline-block rounded px-2 py-0.5 font-medium ${
                        m.movement_type === "IN"
                          ? "bg-emerald-50 text-[#0F4C3A]"
                          : m.movement_type === "OUT"
                          ? "bg-amber-50 text-[#B45309]"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {m.movement_type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {m.movement_type === "OUT" ? "-" : "+"}
                    {fmtNum(m.quantity_kg)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#0F172A]">
                    {m.reference_code}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">{m.notes}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
