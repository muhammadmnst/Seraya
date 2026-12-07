"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Factory, CheckCircle2, ShieldCheck } from "lucide-react";

type RawOption = {
  id: string;
  batch_code: string;
  supplier_name: string;
  weight_kg: number;
  remaining_kg: number;
  total_cost: number;
};

type ProductOption = {
  id: string;
  sku: string;
  name: string;
};

type BatchRow = {
  id: string;
  batch_number: string;
  raw_batch_code: string;
  product_name: string;
  allocated_weight_kg: number;
  shrinkage_pct: number;
  net_output_kg: number;
  reject_weight_kg: number;
  yield_pct: number;
  labor_hours: number;
  operational_cost: number;
  calculated_hpp_per_unit: number;
  qc_moisture_ok: boolean;
  qc_particle_ok: boolean;
  status: string;
  supervisor_name: string;
};

const fmtNum = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);

const fmtRp = (n: number) =>
  `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n)}`;

export function ProductionClient({
  rawInputs,
  products,
  batches,
  userRole,
}: {
  rawInputs: RawOption[];
  products: ProductOption[];
  batches: BatchRow[];
  userRole: string;
}) {
  const router = useRouter();
  const canProduce = ["DIREKTUR", "KEPALA_PRODUKSI", "PETUGAS_PRODUKSI"].includes(
    userRole
  );

  const [rawInputId, setRawInputId] = useState(rawInputs[0]?.id ?? "");
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [allocatedKg, setAllocatedKg] = useState("2000");
  const [shrinkagePct, setShrinkagePct] = useState("48");
  const [rejectKg, setRejectKg] = useState("50");
  const [laborHours, setLaborHours] = useState("16");
  const [opCost, setOpCost] = useState("650000");
  const [qcMoisture, setQcMoisture] = useState(true);
  const [qcParticle, setQcParticle] = useState(true);
  const [completeNow, setCompleteNow] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const selectedRaw = rawInputs.find((r) => r.id === rawInputId);
  const allocNum = Number(allocatedKg || 0);
  const shrinkNum = Number(shrinkagePct || 0);
  const rejectNum = Number(rejectKg || 0);
  const opCostNum = Number(opCost || 0);

  const previewNet = Math.max(0, allocNum * (1 - shrinkNum / 100) - rejectNum);
  const previewYield = allocNum > 0 ? (previewNet / allocNum) * 100 : 0;
  const rawCostAlloc = selectedRaw
    ? (allocNum / Math.max(1, selectedRaw.weight_kg)) * selectedRaw.total_cost
    : 0;
  const previewHpp = previewNet > 0 ? (rawCostAlloc + opCostNum) / previewNet : 0;

  async function handleCreateBatch(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/production-batches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          raw_input_id: rawInputId,
          product_id: productId,
          allocated_weight_kg: allocNum,
          shrinkage_pct: shrinkNum,
          reject_weight_kg: rejectNum,
          labor_hours: Number(laborHours || 0),
          operational_cost: opCostNum,
          qc_moisture_ok: qcMoisture,
          qc_particle_ok: qcParticle,
          complete_now: completeNow,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal membuat batch produksi");
        return;
      }
      setSuccessMsg(
        `Batch ${data.batch.batch_number} tersimpan (Output: ${fmtNum(Number(data.batch.net_output_kg))} kg, HPP: ${fmtRp(Number(data.batch.calculated_hpp_per_unit))}/kg).`
      );
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCompleteQc(id: string) {
    setErrorMsg("");
    try {
      const res = await fetch(`/api/production-batches/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "COMPLETE",
          qc_moisture_ok: true,
          qc_particle_ok: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal menyelesaikan QC");
        return;
      }
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-semibold text-[#0F172A]">
          Produksi & Quality Control (IPO)
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Alokasi bahan baku jangkos menjadi produk jadi dengan perhitungan susut kadar air,
          rendemen, HPP otomatis, dan gerbang QC.
        </p>
      </div>

      {/* Create Batch Form */}
      <section className="rounded-lg border border-[#E2E8F0] bg-white p-6">
        <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
          <Factory className="h-5 w-5 text-[#0F4C3A]" />
          <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
            Input Batch Produksi Baru
          </h2>
        </div>

        {!canProduce ? (
          <p className="mt-4 text-sm text-[#475569]">
            Hanya role Direktur, Kepala Produksi, atau Petugas Produksi yang dapat mencatat
            batch produksi.
          </p>
        ) : rawInputs.length === 0 ? (
          <p className="mt-4 text-sm text-[#475569]">
            Belum ada sisa bahan baku jangkos yang tersedia untuk dialokasikan. Lakukan
            penimbangan masuk di menu <em>Timbangan</em> terlebih dahulu.
          </p>
        ) : (
          <form onSubmit={handleCreateBatch} className="mt-4 space-y-4">
            {errorMsg && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-[#0F4C3A]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Sumber Bahan Baku (RawMaterialInput)
                </label>
                <select
                  required
                  value={rawInputId}
                  onChange={(e) => setRawInputId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                >
                  {rawInputs.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.batch_code} — {r.supplier_name} (Sisa: {fmtNum(r.remaining_kg)} kg)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Produk Output Target
                </label>
                <select
                  required
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} — {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Alokasi Input (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  required
                  value={allocatedKg}
                  onChange={(e) => setAllocatedKg(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Susut Kadar Air (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="95"
                  required
                  value={shrinkagePct}
                  onChange={(e) => setShrinkagePct(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Reject / Afkir (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  value={rejectKg}
                  onChange={(e) => setRejectKg(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Jam Kerja (Jam)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  required
                  value={laborHours}
                  onChange={(e) => setLaborHours(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Biaya Operasional Batch (Rp)
                </label>
                <input
                  type="number"
                  step="1000"
                  min="0"
                  required
                  value={opCost}
                  onChange={(e) => setOpCost(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>

            {/* Live Calculation Preview */}
            <div className="grid gap-3 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-[#475569]">Estimasi Output Bersih</p>
                <p className="text-lg font-semibold text-[#0F172A] tabular-nums">
                  {fmtNum(previewNet)} kg
                </p>
              </div>
              <div>
                <p className="text-xs text-[#475569]">Rendemen (Yield)</p>
                <p className="text-lg font-semibold text-[#52796F] tabular-nums">
                  {fmtNum(previewYield)}%
                </p>
              </div>
              <div>
                <p className="text-xs text-[#475569]">Estimasi HPP Otomatis</p>
                <p className="text-lg font-semibold text-[#0F4C3A] tabular-nums">
                  {fmtRp(previewHpp)} / kg
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 text-sm text-[#0F172A]">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={qcMoisture}
                    onChange={(e) => setQcMoisture(e.target.checked)}
                  />
                  QC Kadar Air OK
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={qcParticle}
                    onChange={(e) => setQcParticle(e.target.checked)}
                  />
                  QC Ukuran Partikel OK
                </label>
                <label className="flex items-center gap-2 font-medium text-[#0F4C3A]">
                  <input
                    type="checkbox"
                    checked={completeNow}
                    onChange={(e) => setCompleteNow(e.target.checked)}
                  />
                  Selesaikan & Masuk Stok Gudang Sekarang
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] rounded-md bg-[#0F4C3A] px-5 py-2 text-sm font-medium text-white hover:bg-[#0B3A2C] disabled:opacity-60"
              >
                {submitting ? "Memproses..." : "Simpan Batch Produksi"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Batches Table */}
      <section className="overflow-x-auto rounded-lg border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] px-6 py-4">
          <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
            Daftar Batch Produksi ({batches.length})
          </h2>
        </div>

        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#475569]">
            <tr>
              <th className="px-4 py-3">No. Batch</th>
              <th className="px-4 py-3">Produk</th>
              <th className="px-4 py-3 text-right">Input (kg)</th>
              <th className="px-4 py-3 text-right">Susut</th>
              <th className="px-4 py-3 text-right">Output (kg)</th>
              <th className="px-4 py-3 text-right">Rendemen</th>
              <th className="px-4 py-3 text-right">HPP / kg</th>
              <th className="px-4 py-3">QC</th>
              <th className="px-4 py-3">Status</th>
              {canProduce && <th className="px-4 py-3 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {batches.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-[#475569]">
                  Belum ada batch produksi tercatat.
                </td>
              </tr>
            ) : (
              batches.map((b) => (
                <tr key={b.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-semibold text-[#0F172A]">
                      {b.batch_number}
                    </p>
                    <p className="text-[11px] text-[#475569]">{b.raw_batch_code}</p>
                  </td>
                  <td className="px-4 py-3 font-medium text-[#0F172A]">{b.product_name}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {fmtNum(b.allocated_weight_kg)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#B45309]">
                    {fmtNum(b.shrinkage_pct)}%
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-[#0F4C3A] tabular-nums">
                    {fmtNum(b.net_output_kg)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {fmtNum(b.yield_pct)}%
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums">
                    {fmtRp(b.calculated_hpp_per_unit)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {b.qc_moisture_ok && b.qc_particle_ok ? (
                      <span className="inline-flex items-center gap-1 text-[#0F4C3A]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Lulus
                      </span>
                    ) : (
                      <span className="text-[#B45309]">Menunggu QC</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium">{b.status}</td>
                  {canProduce && (
                    <td className="px-4 py-3 text-right">
                      {b.status === "QC_PENDING" && (
                        <button
                          type="button"
                          onClick={() => handleCompleteQc(b.id)}
                          className="rounded bg-[#0F4C3A] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#0B3A2C]"
                        >
                          Lulus QC & Selesaikan
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
