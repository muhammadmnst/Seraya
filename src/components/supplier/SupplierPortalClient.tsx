"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Truck, CalendarClock, Scale, Leaf, X } from "lucide-react";
import { LogoutButton } from "@/components/logout-button";

type SupplierOrder = {
  id: string;
  do_number: string;
  requested_date: string;
  scheduled_slot: string;
  estimated_weight_kg: number;
  vehicle_plate: string;
  driver_name: string;
  driver_phone: string;
  status: string;
  reschedule_reason: string;
  weighbridge_ticket: string | null;
  weighbridge_net_kg: number | null;
};

const fmtNum = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));

const STATUS_BADGE: Record<string, string> = {
  REQUESTED: "bg-slate-100 text-slate-700",
  APPROVED: "bg-[#52796F]/15 text-[#0F4C3A]",
  IN_TRANSIT: "bg-amber-50 text-[#B45309]",
  WEIGHED: "bg-emerald-50 text-[#0F4C3A]",
  COMPLETED: "bg-[#0F4C3A] text-white",
  REJECTED: "bg-red-50 text-red-700",
  RESCHEDULE_REQUESTED: "bg-amber-100 text-[#B45309]",
};

export function SupplierPortalClient({
  userName,
  supplier,
  initialOrders,
}: {
  userName: string;
  supplier: {
    name: string;
    supplier_code: string;
    monthly_quota_kg: number;
    price_per_kg: number;
  };
  initialOrders: SupplierOrder[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    requested_date: new Date().toISOString().slice(0, 10),
    estimated_weight_kg: "10000",
    vehicle_plate: "",
    driver_name: "",
    driver_phone: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [rescheduleTarget, setRescheduleTarget] = useState<SupplierOrder | null>(null);
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduling, setRescheduling] = useState(false);

  async function handleCreateDo(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/delivery-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal mengajukan DO");
        return;
      }
      setSuccessMsg(`DO ${data.deliveryOrder.do_number} berhasil diajukan.`);
      setForm({
        requested_date: new Date().toISOString().slice(0, 10),
        estimated_weight_kg: "10000",
        vehicle_plate: "",
        driver_name: "",
        driver_phone: "",
      });
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan");
    } finally {
      setSubmitting(false);
    }
  }

  async function submitReschedule(e: React.FormEvent) {
    e.preventDefault();
    if (!rescheduleTarget) return;
    setRescheduling(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/delivery-orders/${rescheduleTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RESCHEDULE",
          reschedule_reason: rescheduleReason,
          ...(rescheduleDate ? { requested_date: rescheduleDate } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal mengajukan reschedule");
        return;
      }
      setRescheduleTarget(null);
      setRescheduleReason("");
      setRescheduleDate("");
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan");
    } finally {
      setRescheduling(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#0F4C3A] text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F4C3A]">
                PT SERAYA JANGKOS — Portal Pemasok
              </p>
              <h1 className="font-[family-name:var(--font-jakarta)] text-lg font-semibold text-[#0F172A]">
                {supplier.name} ({supplier.supplier_code})
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-[#0F172A]">{userName}</p>
              <p className="text-xs text-[#475569] tabular-nums">
                Kuota: {fmtNum(supplier.monthly_quota_kg)} kg/bln
              </p>
            </div>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Form Pengajuan DO */}
        <section className="rounded-lg border border-[#E2E8F0] bg-white p-6">
          <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
            <Truck className="h-5 w-5 text-[#0F4C3A]" />
            <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
              Ajukan Delivery Order (DO) Baru
            </h2>
          </div>

          <form onSubmit={handleCreateDo} className="mt-4 space-y-4">
            {errorMsg && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-[#0F4C3A]">
                {successMsg}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Tanggal Pengiriman
                </label>
                <input
                  type="date"
                  required
                  value={form.requested_date}
                  onChange={(e) => setForm({ ...form, requested_date: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Estimasi Berat (kg)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.estimated_weight_kg}
                  onChange={(e) =>
                    setForm({ ...form, estimated_weight_kg: e.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Plat Nomor Truk
                </label>
                <input
                  required
                  placeholder="BM 9124 QU"
                  value={form.vehicle_plate}
                  onChange={(e) => setForm({ ...form, vehicle_plate: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">Nama Sopir</label>
                <input
                  required
                  value={form.driver_name}
                  onChange={(e) => setForm({ ...form, driver_name: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  No. HP Sopir
                </label>
                <input
                  required
                  value={form.driver_phone}
                  onChange={(e) => setForm({ ...form, driver_phone: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] rounded-md bg-[#0F4C3A] px-5 py-2 text-sm font-medium text-white hover:bg-[#0B3A2C] disabled:opacity-60"
              >
                {submitting ? "Mengajukan..." : "Kirim Pengajuan DO"}
              </button>
            </div>
          </form>
        </section>

        {/* Riwayat DO */}
        <section className="overflow-x-auto rounded-lg border border-[#E2E8F0] bg-white">
          <div className="border-b border-[#E2E8F0] px-6 py-4">
            <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
              Riwayat & Status Delivery Order ({initialOrders.length})
            </h2>
          </div>

          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#475569]">
              <tr>
                <th className="px-4 py-3">No. DO</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Slot Kedatangan</th>
                <th className="px-4 py-3">Armada & Sopir</th>
                <th className="px-4 py-3 text-right">Estimasi (kg)</th>
                <th className="px-4 py-3 text-right">Hasil Timbang (kg)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {initialOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-[#475569]">
                    Belum ada pengajuan DO.
                  </td>
                </tr>
              ) : (
                initialOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F172A]">
                      {o.do_number}
                    </td>
                    <td className="px-4 py-3 text-sm">{fmtDate(o.requested_date)}</td>
                    <td className="px-4 py-3 text-xs text-[#475569]">
                      {o.scheduled_slot || "Menunggu penjadwalan"}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#0F172A]">{o.vehicle_plate}</p>
                      <p className="text-xs text-[#475569]">
                        {o.driver_name} · {o.driver_phone}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {fmtNum(o.estimated_weight_kg)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {o.weighbridge_net_kg !== null ? (
                        <div>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#0F4C3A]">
                            <Scale className="h-3.5 w-3.5" />
                            {fmtNum(o.weighbridge_net_kg)}
                          </span>
                          <p className="text-[11px] text-[#475569]">
                            {o.weighbridge_ticket}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-[#475569]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span
                        className={`inline-block rounded px-2 py-0.5 font-medium ${
                          STATUS_BADGE[o.status] ?? "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {["REQUESTED", "APPROVED"].includes(o.status) && (
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleTarget(o);
                            setRescheduleReason("");
                            setRescheduleDate(o.requested_date.slice(0, 10));
                          }}
                          className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                        >
                          <CalendarClock className="h-3.5 w-3.5" />
                          Reschedule
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </main>

      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-[#E2E8F0] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="font-[family-name:var(--font-jakarta)] text-base font-semibold">
                Ajukan Reschedule ({rescheduleTarget.do_number})
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="rounded p-1 text-[#475569]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={submitReschedule} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Tanggal Pengiriman Baru
                </label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569]">
                  Alasan Reschedule
                </label>
                <textarea
                  required
                  minLength={5}
                  rows={3}
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  placeholder="Contoh: Kendala antrean muat di PKS, mohon geser ke besok pagi."
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  className="min-h-[44px] rounded-md border border-[#E2E8F0] px-4 py-2 text-sm text-[#475569]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={rescheduling}
                  className="min-h-[44px] rounded-md bg-[#B45309] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                >
                  {rescheduling ? "Mengirim..." : "Kirim Reschedule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
