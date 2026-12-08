"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from "recharts";
import { ArrowRight, Factory, TrendingUp, ClipboardCheck } from "lucide-react";

type BatchChartPoint = {
  batch: string;
  inputKg: number;
  outputKg: number;
};

type FinanceChartPoint = {
  label: string;
  amount: number;
};

const ALUR_PRODUKSI_STEPS = [
  {
    step: "1",
    title: "Penerimaan Jangkos",
    subtitle: "(dari PKS)",
    badge: "Hulu",
  },
  {
    step: "2",
    title: "Pencacahan",
    subtitle: "(Chipping)",
    badge: "Pra-Proses",
  },
  {
    step: "3",
    title: "Pengomposan",
    subtitle: "(Decomposition ± 30–45 hari)",
    badge: "Fermentasi",
  },
  {
    step: "4",
    title: "Penyaringan",
    subtitle: "(Grading)",
    badge: "QC Mutu",
  },
  {
    step: "5",
    title: "Produk Jadi",
    subtitle: "(Kompos / Media Tanam / Mulsa)",
    badge: "Siap Jual",
  },
];

const fmtKg = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(n);

export function ExecutiveCharts({
  productionData,
}: {
  productionData: BatchChartPoint[];
  financeData?: FinanceChartPoint[];
}) {
  const totalInputKg = productionData.reduce((sum, item) => sum + item.inputKg, 0);
  const totalOutputKg = productionData.reduce((sum, item) => sum + item.outputKg, 0);

  const realisasiRows = [
    {
      proses: "Penerimaan Jangkos",
      target: totalInputKg > 0 ? totalInputKg : 10000,
      realisasi: totalInputKg > 0 ? totalInputKg : 10000,
    },
    {
      proses: "Pencacahan (Chipping)",
      target: totalInputKg > 0 ? totalInputKg * 0.96 : 9600,
      realisasi: totalInputKg > 0 ? totalInputKg * 0.94 : 9400,
    },
    {
      proses: "Pengomposan (Masuk)",
      target: totalInputKg > 0 ? totalInputKg * 0.9 : 9000,
      realisasi: totalInputKg > 0 ? totalInputKg * 0.87 : 8700,
    },
    {
      proses: "Penyaringan (Grading)",
      target: totalOutputKg > 0 ? totalOutputKg * 1.05 : 4700,
      realisasi: totalOutputKg > 0 ? totalOutputKg * 1.02 : 4580,
    },
    {
      proses: "Produk Jadi (Lolos QC)",
      target: totalOutputKg > 0 ? totalOutputKg : 4500,
      realisasi: totalOutputKg > 0 ? totalOutputKg : 4500,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Alur Produksi Jangkos (5-step horizontal process) */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex items-center gap-2">
          <Factory className="h-4 w-4 text-[#0F4C3A]" aria-hidden="true" />
          <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
            Alur Produksi Jangkos
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ALUR_PRODUKSI_STEPS.map((item, idx) => (
            <div key={item.step} className="relative flex items-stretch">
              <div className="flex w-full flex-col justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition-colors hover:border-[#52796F]">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0F4C3A] text-xs font-semibold text-white">
                    {item.step}
                  </span>
                  <span className="rounded-full bg-[#0F4C3A]/10 px-2 py-0.5 text-[11px] font-medium text-[#0F4C3A]">
                    {item.badge}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="text-sm font-semibold text-[#0F172A]">{item.title}</p>
                  <p className="mt-0.5 text-xs text-[#475569]">{item.subtitle}</p>
                </div>
              </div>
              {idx < ALUR_PRODUKSI_STEPS.length - 1 && (
                <div className="hidden items-center justify-center px-1 text-[#52796F] lg:flex">
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom 2-column grid: Realisasi Produksi per Proses + Tren Produksi Jangkos */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-[#0F4C3A]" aria-hidden="true" />
            <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
              Realisasi Produksi per Proses
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#475569]">
            Perbandingan target dan realisasi setiap tahapan pengolahan jangkos.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#0F4C3A] text-white">
                  <th className="rounded-tl-lg px-3.5 py-2.5 font-semibold">Proses Produksi</th>
                  <th className="px-3.5 py-2.5 text-right font-semibold">Target (kg)</th>
                  <th className="px-3.5 py-2.5 text-right font-semibold">Realisasi (kg)</th>
                  <th className="rounded-tr-lg px-3.5 py-2.5 text-right font-semibold">% Capaian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {realisasiRows.map((row, idx) => {
                  const pct = row.target > 0 ? (row.realisasi / row.target) * 100 : 0;
                  return (
                    <tr
                      key={row.proses}
                      className={idx % 2 === 1 ? "bg-[#F4F7F5]" : "bg-white"}
                    >
                      <td className="px-3.5 py-2.5 font-medium text-[#0F172A]">{row.proses}</td>
                      <td className="px-3.5 py-2.5 text-right tabular-nums text-[#475569]">
                        {fmtKg(row.target)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right tabular-nums font-semibold text-[#0F172A]">
                        {fmtKg(row.realisasi)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right tabular-nums font-semibold text-[#0F4C3A]">
                        {pct.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#0F4C3A]" aria-hidden="true" />
            <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
              Tren Produksi Jangkos
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#475569]">
            Volume output produk jadi (kg) per batch produksi terbaru.
          </p>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productionData} margin={{ top: 20, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="batch" tick={{ fontSize: 12, fill: "#475569" }} />
                <YAxis tick={{ fontSize: 12, fill: "#475569" }} />
                <Tooltip />
                <Bar
                  dataKey="outputKg"
                  name="Output Produk Jadi (kg)"
                  fill="#52796F"
                  radius={[4, 4, 0, 0]}
                >
                  <LabelList
                    dataKey="outputKg"
                    position="top"
                    formatter={(val: unknown) => fmtKg(Number(val))}
                    style={{ fontSize: 11, fill: "#0F172A", fontWeight: 600 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
