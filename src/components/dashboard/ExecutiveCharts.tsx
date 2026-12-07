"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

type BatchChartPoint = {
  batch: string;
  inputKg: number;
  outputKg: number;
};

type FinanceChartPoint = {
  label: string;
  amount: number;
};

export function ExecutiveCharts({
  productionData,
  financeData,
}: {
  productionData: BatchChartPoint[];
  financeData: FinanceChartPoint[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
        <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
          Produksi IPO: Input vs Output (kg)
        </h2>
        <p className="mt-0.5 text-xs text-[#475569]">
          Perbandingan alokasi jangkos masuk terhadap output produk jadi lolos QC.
        </p>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={productionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="batch" tick={{ fontSize: 12, fill: "#475569" }} />
              <YAxis tick={{ fontSize: 12, fill: "#475569" }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="inputKg" name="Input Jangkos (kg)" fill="#52796F" radius={[4, 4, 0, 0]} />
              <Bar dataKey="outputKg" name="Output Bersih (kg)" fill="#0F4C3A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
        <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
          Ringkasan Finansial: Pendapatan vs Biaya (Rp)
        </h2>
        <p className="mt-0.5 text-xs text-[#475569]">
          Akumulasi nilai pesanan penjualan dibandingkan total biaya bahan baku & operasional.
        </p>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={financeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#475569" }} />
              <YAxis tick={{ fontSize: 12, fill: "#475569" }} />
              <Tooltip />
              <Bar dataKey="amount" name="Nominal (Rp)" fill="#0F4C3A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
