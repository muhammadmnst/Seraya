"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Scale, CheckCircle2, Lock } from "lucide-react";

type PendingDo = {
  id: string;
  do_number: string;
  supplier_name: string;
  vehicle_plate: string;
  estimated_weight_kg: number;
  status: string;
};

type WeighbridgeRow = {
  id: string;
  ticket_number: string;
  do_number: string;
  vehicle_plate: string;
  supplier_name: string;
  gross_weight_kg: number;
  tare_weight_kg: number;
  net_weight_kg: number;
  scale_device_id: string;
  weighed_at: string;
  batch_code: string;
  variance_vs_est_kg: number;
  raw_material_cost: number;
  transport_cost: number;
};

const fmtNum = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);

const fmtRp = (n: number) =>
  `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n)}`;

const fmtDateTime = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));

export function WeighbridgeClient({
  pendingDos,
  logs,
  userRole,
}: {
  pendingDos: PendingDo[];
  logs: WeighbridgeRow[];
  userRole: string;
}) {
  const router = useRouter();
  const canOperate = ["DIREKTUR", "KEPALA_PRODUKSI", "PETUGAS_GUDANG"].includes(
    userRole
  );

  const [doId, setDoId] = useState(pendingDos[0]?.id ?? "");
  const [ticketNumber, setTicketNumber] = useState(
    `WB-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [grossKg, setGrossKg] = useState("18500");
  const [tareKg, setTareKg] = useState("6200");
  const [moisturePct, setMoisturePct] = useState("58.0");
  const [deviceId, setDeviceId] = useState("WB-GATE-01");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const previewNet = Math.max(0, Number(grossKg || 0) - Number(tareKg || 0));

  async function handleIngest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/weighbridge/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticket_number: ticketNumber,
          do_id: doId,
          gross_weight_kg: Number(grossKg),
          tare_weight_kg: Number(tareKg),
          scale_device_id: deviceId,
          initial_moisture_pct: Number(moisturePct),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal menangkap data timbangan");
        return;
      }
      setSuccessMsg(
        `Tiket ${data.weighbridgeLog.ticket_number} terekam otomatis (${fmtNum(Number(data.weighbridgeLog.net_weight_kg))} kg) → RawMaterialInputs & stok gudang diperbarui.`
      );
      setTicketNumber(
        `WB-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`
      );
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-semibold text-[#0F172A]">
          Timbangan Otomatis (Weighbridge) & Penerimaan Bahan Baku
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Seluruh berat bahan baku pada <code className="text-xs">RawMaterialInputs</code>{" "}
          ditangkap otomatis melalui endpoint <code className="text-xs">POST /api/weighbridge/ingest</code>{" "}
          tanpa input berat manual admin.
        </p>
      </div>

      {/* Simulator / Capture Panel */}
      <section className="rounded-lg border border-[#E2E8F0] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-[#0F4C3A]" />
            <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
              Simulator Penangkapan Hasil Timbang Otomatis
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded bg-[#0F4C3A]/10 px-2.5 py-1 text-xs font-medium text-[#0F4C3A]">
            <Lock className="h-3.5 w-3.5" />
            Perhitungan Netto Server-Side
          </span>
        </div>

        {!canOperate ? (
          <p className="mt-4 text-sm text-[#475569]">
            Hanya role Direktur, Kepala Produksi, atau Petugas Gudang (serta perangkat
            timbangan dengan <code className="text-xs">X-Device-Secret</code>) yang dapat
            mengirim data timbangan.
          </p>
        ) : pendingDos.length === 0 ? (
          <p className="mt-4 text-sm text-[#475569]">
            Saat ini tidak ada DO berstatus <strong>APPROVED</strong> atau{" "}
            <strong>IN_TRANSIT</strong> yang menunggu penimbangan. Setujui DO di menu{" "}
            <em>Delivery Order (DO)</em> terlebih dahulu.
          </p>
        ) : (
          <form onSubmit={handleIngest} className="mt-4 space-y-4">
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

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium text-[#475569]">
                  Pilih Delivery Order (APPROVED / IN_TRANSIT)
                </label>
                <select
                  required
                  value={doId}
                  onChange={(e) => setDoId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                >
                  {pendingDos.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.do_number} — {d.supplier_name} ({d.vehicle_plate}, Est.{" "}
                      {fmtNum(d.estimated_weight_kg)} kg)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  No. Tiket Timbangan
                </label>
                <input
                  required
                  value={ticketNumber}
                  onChange={(e) => setTicketNumber(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Berat Bruto / Gross (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  required
                  value={grossKg}
                  onChange={(e) => setGrossKg(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Berat Tara / Kosong (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  value={tareKg}
                  onChange={(e) => setTareKg(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Pratinjau Netto (Otomatis)
                </label>
                <div className="mt-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F4C3A] tabular-nums">
                  {fmtNum(previewNet)} kg
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Kadar Air Awal (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  required
                  value={moisturePct}
                  onChange={(e) => setMoisturePct(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  ID Perangkat Timbangan
                </label>
                <input
                  required
                  value={deviceId}
                  onChange={(e) => setDeviceId(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] rounded-md bg-[#0F4C3A] px-5 py-2 text-sm font-medium text-white hover:bg-[#0B3A2C] disabled:opacity-60"
              >
                {submitting ? "Menangkap Data..." : "Tangkap Hasil Timbang (Auto-Ingest)"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Logs & Raw Material Inputs Table */}
      <section className="overflow-x-auto rounded-lg border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] px-6 py-4">
          <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
            Riwayat Log Timbangan & Bahan Baku Masuk ({logs.length})
          </h2>
        </div>

        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#475569]">
            <tr>
              <th className="px-4 py-3">Tiket / Batch</th>
              <th className="px-4 py-3">DO & Pemasok</th>
              <th className="px-4 py-3">Waktu Timbang</th>
              <th className="px-4 py-3 text-right">Bruto (kg)</th>
              <th className="px-4 py-3 text-right">Tara (kg)</th>
              <th className="px-4 py-3 text-right">Netto (kg)</th>
              <th className="px-4 py-3 text-right">Selisih Est.</th>
              <th className="px-4 py-3 text-right">Biaya Bahan + Angkut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-[#475569]">
                  Belum ada log timbangan tercatat.
                </td>
              </tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-semibold text-[#0F172A]">
                      {l.ticket_number}
                    </p>
                    <p className="font-mono text-[11px] text-[#52796F]">
                      {l.batch_code} · {l.scale_device_id}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#0F172A]">{l.supplier_name}</p>
                    <p className="text-xs text-[#475569]">
                      {l.do_number} · {l.vehicle_plate}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    {fmtDateTime(l.weighed_at)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {fmtNum(l.gross_weight_kg)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {fmtNum(l.tare_weight_kg)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-[#0F4C3A] tabular-nums">
                    {fmtNum(l.net_weight_kg)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-xs">
                    <span
                      className={
                        l.variance_vs_est_kg < 0 ? "text-[#B45309]" : "text-[#0F4C3A]"
                      }
                    >
                      {l.variance_vs_est_kg >= 0 ? "+" : ""}
                      {fmtNum(l.variance_vs_est_kg)} kg
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {fmtRp(l.raw_material_cost + l.transport_cost)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
