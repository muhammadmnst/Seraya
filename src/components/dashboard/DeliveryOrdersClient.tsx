"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Truck, X } from "lucide-react";

type DoItem = {
  id: string;
  do_number: string;
  supplier_name: string;
  supplier_code: string;
  requested_date: string;
  scheduled_slot: string;
  estimated_weight_kg: number;
  vehicle_plate: string;
  driver_name: string;
  status: string;
  reschedule_reason: string;
  weighbridge_net_kg: number | null;
};

const STATUS_FILTERS = [
  "ALL",
  "REQUESTED",
  "RESCHEDULE_REQUESTED",
  "APPROVED",
  "IN_TRANSIT",
  "WEIGHED",
  "COMPLETED",
  "REJECTED",
];

const fmtNum = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));

export function DeliveryOrdersClient({
  initialOrders,
  userRole,
}: {
  initialOrders: DoItem[];
  userRole: string;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState("ALL");
  const [approveTarget, setApproveTarget] = useState<DoItem | null>(null);
  const [slot, setSlot] = useState("08:00 - 10:00 WIB");
  const [dateInput, setDateInput] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const canManage = ["DIREKTUR", "KEPALA_PRODUKSI", "PETUGAS_GUDANG"].includes(userRole);

  const visibleOrders =
    filter === "ALL"
      ? initialOrders
      : initialOrders.filter((o) => o.status === filter);

  async function runAction(
    id: string,
    payload: Record<string, string>
  ) {
    setBusyId(id);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/delivery-orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal memproses DO");
        return;
      }
      setApproveTarget(null);
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-semibold text-[#0F172A]">
          Jadwal & Persetujuan Delivery Order (DO)
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Setujui pengajuan DO pemasok, tetapkan slot kedatangan, dan pantau status armada.
        </p>
      </div>

      {errorMsg && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === st
                ? "border-[#0F4C3A] bg-[#0F4C3A] text-white"
                : "border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]"
            }`}
          >
            {st === "ALL" ? `Semua (${initialOrders.length})` : st}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#475569]">
            <tr>
              <th className="px-4 py-3">No. DO</th>
              <th className="px-4 py-3">Pemasok</th>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Slot</th>
              <th className="px-4 py-3">Armada</th>
              <th className="px-4 py-3 text-right">Estimasi (kg)</th>
              <th className="px-4 py-3 text-right">Netto Timbang (kg)</th>
              <th className="px-4 py-3">Status</th>
              {canManage && <th className="px-4 py-3 text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {visibleOrders.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-[#475569]">
                  Tidak ada Delivery Order untuk filter ini.
                </td>
              </tr>
            ) : (
              visibleOrders.map((o) => (
                <tr key={o.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F172A]">
                    {o.do_number}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#0F172A]">{o.supplier_name}</p>
                    <p className="text-xs text-[#475569]">{o.supplier_code}</p>
                  </td>
                  <td className="px-4 py-3 text-sm">{fmtDate(o.requested_date)}</td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    {o.scheduled_slot || "—"}
                    {o.reschedule_reason && (
                      <p className="mt-0.5 text-[11px] text-[#B45309]">
                        Alasan: {o.reschedule_reason}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#0F172A]">{o.vehicle_plate}</p>
                    <p className="text-xs text-[#475569]">{o.driver_name}</p>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {fmtNum(o.estimated_weight_kg)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-medium text-[#0F4C3A]">
                    {o.weighbridge_net_kg !== null ? fmtNum(o.weighbridge_net_kg) : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium">{o.status}</td>
                  {canManage && (
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        {["REQUESTED", "RESCHEDULE_REQUESTED"].includes(o.status) && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === o.id}
                              onClick={() => {
                                setApproveTarget(o);
                                setSlot(o.scheduled_slot || "08:00 - 10:00 WIB");
                                setDateInput(o.requested_date.slice(0, 10));
                              }}
                              className="inline-flex items-center gap-1 rounded bg-[#0F4C3A] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#0B3A2C]"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Setujui
                            </button>
                            <button
                              type="button"
                              disabled={busyId === o.id}
                              onClick={() => runAction(o.id, { action: "REJECT" })}
                              className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Tolak
                            </button>
                          </>
                        )}
                        {o.status === "APPROVED" && (
                          <button
                            type="button"
                            disabled={busyId === o.id}
                            onClick={() => runAction(o.id, { action: "IN_TRANSIT" })}
                            className="inline-flex items-center gap-1 rounded bg-[#B45309] px-2.5 py-1.5 text-xs font-medium text-white"
                          >
                            <Truck className="h-3.5 w-3.5" />
                            Dalam Perjalanan
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {approveTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#E2E8F0] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold">
                Setujui & Jadwalkan ({approveTarget.do_number})
              </h2>
              <button
                type="button"
                onClick={() => setApproveTarget(null)}
                className="rounded p-1 text-[#475569]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAction(approveTarget.id, {
                  action: "APPROVE",
                  scheduled_slot: slot,
                  requested_date: dateInput,
                });
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Tanggal Kedatangan
                </label>
                <input
                  type="date"
                  required
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Slot Jam Kedatangan
                </label>
                <input
                  required
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  placeholder="08:00 - 10:00 WIB"
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setApproveTarget(null)}
                  className="min-h-[44px] rounded-md border border-[#E2E8F0] px-4 py-2 text-sm text-[#475569]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={busyId === approveTarget.id}
                  className="min-h-[44px] rounded-md bg-[#0F4C3A] px-4 py-2 text-sm font-medium text-white"
                >
                  Simpan & Setujui
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
