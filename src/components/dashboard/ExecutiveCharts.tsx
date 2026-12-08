"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { TrendingUp, ClipboardCheck } from "lucide-react";

type BatchChartPoint = {
  batch: string;
  inputKg: number;
  outputKg: number;
};

type FinanceChartPoint = {
  label: string;
  amount: number;
};

const DAILY_TREND_30_DAYS = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const wave = Math.sin(i * 0.45);
  const wave2 = Math.cos(i * 0.35);
  return {
    hari: `${day} Des`,
    kompos: Math.round(420 + wave * 45 + (i % 4) * 12),
    mulsa: Math.round(310 + wave2 * 35 + (i % 3) * 10),
    mediaTanam: Math.round(240 + wave * 28 + (i % 5) * 8),
    briket: Math.round(160 + wave2 * 22 + (i % 3) * 7),
  };
});

const PRODUCT_REALIZATION = [
  {
    produk: "Kompos Organik Jangkos",
    kategori: "Pupuk Organik Padat",
    targetKg: 13000,
    realisasiKg: DAILY_TREND_30_DAYS.reduce((s, d) => s + d.kompos, 0),
  },
  {
    produk: "Mulsa Tanaman",
    kategori: "Penutup Tanah Organik",
    targetKg: 9500,
    realisasiKg: DAILY_TREND_30_DAYS.reduce((s, d) => s + d.mulsa, 0),
  },
  {
    produk: "Media Tanam",
    kategori: "Hortikultura & Pembibitan",
    targetKg: 7500,
    realisasiKg: DAILY_TREND_30_DAYS.reduce((s, d) => s + d.mediaTanam, 0),
  },
  {
    produk: "Briket Biomassa",
    kategori: "Energi Terbarukan",
    targetKg: 5000,
    realisasiKg: DAILY_TREND_30_DAYS.reduce((s, d) => s + d.briket, 0),
  },
];

const fmtKg = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n);

export function ExecutiveCharts({
  productionData: _productionData,
  financeData: _financeData,
}: {
  productionData?: BatchChartPoint[];
  financeData?: FinanceChartPoint[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Realisasi Produksi per Produk */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-[#0F4C3A]" aria-hidden="true" />
          <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
            Realisasi Produksi per Produk
          </h2>
        </div>
        <p className="mt-0.5 text-xs text-[#475569]">
          Perbandingan target dan realisasi bulanan produk yang dijual PT SERAYA JANGKOS.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[#0F4C3A] text-white">
                <th className="rounded-tl-lg px-3 py-2.5 font-semibold">Produk</th>
                <th className="px-3 py-2.5 text-right font-semibold">Target (kg)</th>
                <th className="px-3 py-2.5 text-right font-semibold">Realisasi (kg)</th>
                <th className="rounded-tr-lg px-3 py-2.5 text-right font-semibold">% Capaian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {PRODUCT_REALIZATION.map((row, idx) => {
                const pct = row.targetKg > 0 ? (row.realisasiKg / row.targetKg) * 100 : 0;
                return (
                  <tr
                    key={row.produk}
                    className={idx % 2 === 1 ? "bg-[#F4F7F5]" : "bg-white"}
                  >
                    <td className="px-3 py-2.5">
                      <p className="font-medium text-[#0F172A]">{row.produk}</p>
                      <p className="text-[11px] text-[#475569]">{row.kategori}</p>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-[#475569]">
                      {fmtKg(row.targetKg)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-[#0F172A]">
                      {fmtKg(row.realisasiKg)}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-[#0F4C3A]">
                      {pct.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tren Produksi Harian per Produk (30 Hari / 1 Bulan) */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-7">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-[#0F4C3A]" aria-hidden="true" />
          <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
            Tren Produksi Harian per Produk (1 Bulan)
          </h2>
        </div>
        <p className="mt-0.5 text-xs text-[#475569]">
          Volume produksi harian (kg) untuk setiap produk olahan jangkos selama 30 hari.
        </p>

        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={DAILY_TREND_30_DAYS} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="hari"
                tick={{ fontSize: 11, fill: "#475569" }}
                interval={4}
              />
              <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone"
                dataKey="kompos"
                name="Kompos Organik"
                stroke="#0F4C3A"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="mulsa"
                name="Mulsa Tanaman"
                stroke="#52796F"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="mediaTanam"
                name="Media Tanam"
                stroke="#0284C7"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="briket"
                name="Briket Biomassa"
                stroke="#B45309"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
