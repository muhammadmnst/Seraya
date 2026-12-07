"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, Wallet, CheckCircle2 } from "lucide-react";

type CustomerOption = {
  id: string;
  name: string;
  customer_type: string;
  payment_terms: string;
};

type ProductOption = {
  id: string;
  sku: string;
  name: string;
  selling_price: number;
};

type OrderRow = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_type: string;
  payment_terms: string;
  product_name: string;
  quantity_kg: number;
  total_price: number;
  order_status: string;
  payment_status: string;
  order_date: string;
};

type ExpenseRow = {
  id: string;
  category: string;
  description: string;
  amount: number;
  expense_date: string;
  recorded_by: string;
};

const EXPENSE_CATEGORIES = [
  { value: "VARIABLE_PRODUCTION", label: "Biaya Variabel Produksi" },
  { value: "VARIABLE_LOGISTICS", label: "Biaya Variabel Logistik" },
  { value: "FIXED_SALARY", label: "Gaji Tetap Operasional" },
  { value: "FIXED_DEPRECIATION", label: "Penyusutan Aset & Mesin" },
  { value: "COMPLIANCE_K3_APD", label: "Kepatuhan K3 & APD" },
  { value: "KPI_INCENTIVE", label: "Insentif KPI Tim" },
];

const fmtNum = (n: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);

const fmtRp = (n: number) =>
  `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n)}`;

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));

export function SalesExpensesClient({
  customers,
  products,
  orders,
  expenses,
  userRole,
}: {
  customers: CustomerOption[];
  products: ProductOption[];
  orders: OrderRow[];
  expenses: ExpenseRow[];
  userRole: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"orders" | "expenses">("orders");

  const canWriteOrder = ["DIREKTUR", "PEMASARAN", "ADMIN_KEUANGAN"].includes(userRole);
  const canWriteExpense = ["DIREKTUR", "ADMIN_KEUANGAN", "KEPALA_PRODUKSI"].includes(userRole);

  // Order Form State
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [qtyKg, setQtyKg] = useState("500");
  const [paymentStatus, setPaymentStatus] = useState<"UNPAID" | "PARTIAL" | "PAID">("UNPAID");

  // Expense Form State
  const [category, setCategory] = useState("VARIABLE_PRODUCTION");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("500000");
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().slice(0, 10));

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const selectedProduct = products.find((p) => p.id === productId);
  const previewTotal = (selectedProduct?.selling_price ?? 0) * Number(qtyKg || 0);

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: customerId,
          product_id: productId,
          quantity_kg: Number(qtyKg),
          payment_status: paymentStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal membuat pesanan");
        return;
      }
      setSuccessMsg(`Pesanan ${data.order.order_number} berhasil dibuat & stok gudang terpotong.`);
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan");
    } finally {
      setSubmitting(false);
    }
  }

  async function markOrderPaid(id: string) {
    setErrorMsg("");
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_status: "PAID", order_status: "COMPLETED" }),
      });
      if (!res.ok) {
        const d = await res.json();
        setErrorMsg(d.error ?? "Gagal memperbarui status pembayaran");
        return;
      }
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan");
    }
  }

  async function handleCreateExpense(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          description,
          amount: Number(amount),
          expense_date: expenseDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal mencatat biaya");
        return;
      }
      setSuccessMsg("Biaya operasional berhasil dicatat.");
      setDescription("");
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
          Penjualan B2B/B2C & Biaya Operasional
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Kelola pesanan pelanggan dengan pemotongan stok otomatis serta pencatatan biaya
          operasional termasuk K3/APD dan insentif KPI.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#E2E8F0]">
        <button
          type="button"
          onClick={() => {
            setTab("orders");
            setErrorMsg("");
            setSuccessMsg("");
          }}
          className={`min-h-[44px] border-b-2 px-4 py-2 text-sm font-medium ${
            tab === "orders"
              ? "border-[#0F4C3A] text-[#0F4C3A]"
              : "border-transparent text-[#475569]"
          }`}
        >
          Pesanan Penjualan ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("expenses");
            setErrorMsg("");
            setSuccessMsg("");
          }}
          className={`min-h-[44px] border-b-2 px-4 py-2 text-sm font-medium ${
            tab === "expenses"
              ? "border-[#0F4C3A] text-[#0F4C3A]"
              : "border-transparent text-[#475569]"
          }`}
        >
          Biaya Operasional ({expenses.length})
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-[#0F4C3A]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-6">
          {canWriteOrder && (
            <section className="rounded-lg border border-[#E2E8F0] bg-white p-6">
              <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
                <ShoppingBag className="h-5 w-5 text-[#0F4C3A]" />
                <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold">
                  Buat Pesanan Baru (B2B / B2C)
                </h2>
              </div>
              <form onSubmit={handleCreateOrder} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-xs font-medium text-[#475569]">Pelanggan</label>
                    <select
                      required
                      value={customerId}
                      onChange={(e) => setCustomerId(e.target.value)}
                      className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                    >
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.payment_terms})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#475569]">Produk</label>
                    <select
                      required
                      value={productId}
                      onChange={(e) => setProductId(e.target.value)}
                      className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({fmtRp(p.selling_price)}/kg)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#475569]">
                      Kuantitas (kg)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={qtyKg}
                      onChange={(e) => setQtyKg(e.target.value)}
                      className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#475569]">
                      Status Pembayaran
                    </label>
                    <select
                      value={paymentStatus}
                      onChange={(e) =>
                        setPaymentStatus(e.target.value as "UNPAID" | "PARTIAL" | "PAID")
                      }
                      className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                    >
                      <option value="UNPAID">UNPAID</option>
                      <option value="PARTIAL">PARTIAL</option>
                      <option value="PAID">PAID</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-4">
                  <p className="text-sm text-[#475569]">
                    Estimasi Total Tagihan:{" "}
                    <span className="font-semibold text-[#0F4C3A] tabular-nums">
                      {fmtRp(previewTotal)}
                    </span>
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[44px] rounded-md bg-[#0F4C3A] px-5 py-2 text-sm font-medium text-white hover:bg-[#0B3A2C] disabled:opacity-60"
                  >
                    {submitting ? "Memproses..." : "Simpan Pesanan"}
                  </button>
                </div>
              </form>
            </section>
          )}

          <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#475569]">
                <tr>
                  <th className="px-4 py-3">No. Order</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Pelanggan</th>
                  <th className="px-4 py-3">Produk</th>
                  <th className="px-4 py-3 text-right">Qty (kg)</th>
                  <th className="px-4 py-3 text-right">Total (Rp)</th>
                  <th className="px-4 py-3">Pembayaran</th>
                  {canWriteOrder && <th className="px-4 py-3 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-mono text-xs font-semibold">
                      {o.order_number}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475569]">
                      {fmtDate(o.order_date)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#0F172A]">{o.customer_name}</p>
                      <p className="text-xs text-[#475569]">
                        {o.customer_type} · {o.payment_terms}
                      </p>
                    </td>
                    <td className="px-4 py-3">{o.product_name}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {fmtNum(o.quantity_kg)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      {fmtRp(o.total_price)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span
                        className={`inline-block rounded px-2 py-0.5 font-medium ${
                          o.payment_status === "PAID"
                            ? "bg-emerald-50 text-[#0F4C3A]"
                            : "bg-amber-50 text-[#B45309]"
                        }`}
                      >
                        {o.payment_status}
                      </span>
                    </td>
                    {canWriteOrder && (
                      <td className="px-4 py-3 text-right">
                        {o.payment_status !== "PAID" && (
                          <button
                            type="button"
                            onClick={() => markOrderPaid(o.id)}
                            className="rounded bg-[#0F4C3A] px-2.5 py-1.5 text-xs font-medium text-white"
                          >
                            Tandai Lunas
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "expenses" && (
        <div className="space-y-6">
          {canWriteExpense && (
            <section className="rounded-lg border border-[#E2E8F0] bg-white p-6">
              <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
                <Wallet className="h-5 w-5 text-[#0F4C3A]" />
                <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold">
                  Catat Biaya Operasional
                </h2>
              </div>
              <form onSubmit={handleCreateExpense} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-xs font-medium text-[#475569]">Kategori</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                    >
                      {EXPENSE_CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="lg:col-span-2">
                    <label className="block text-xs font-medium text-[#475569]">
                      Deskripsi Pengeluaran
                    </label>
                    <input
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Contoh: Pembelian APD operator & sepatu safety"
                      className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#475569]">
                      Nominal (Rp)
                    </label>
                    <input
                      type="number"
                      min="1000"
                      step="1000"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="w-48">
                    <label className="block text-xs font-medium text-[#475569]">Tanggal</label>
                    <input
                      type="date"
                      required
                      value={expenseDate}
                      onChange={(e) => setExpenseDate(e.target.value)}
                      className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[44px] rounded-md bg-[#0F4C3A] px-5 py-2 text-sm font-medium text-white hover:bg-[#0B3A2C] disabled:opacity-60"
                  >
                    {submitting ? "Menyimpan..." : "Simpan Biaya"}
                  </button>
                </div>
              </form>
            </section>
          )}

          <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#475569]">
                <tr>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Deskripsi</th>
                  <th className="px-4 py-3">Dicatat Oleh</th>
                  <th className="px-4 py-3 text-right">Nominal (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {expenses.map((ex) => (
                  <tr key={ex.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 text-xs text-[#475569]">
                      {fmtDate(ex.expense_date)}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#0F4C3A]">
                      {ex.category}
                    </td>
                    <td className="px-4 py-3">{ex.description}</td>
                    <td className="px-4 py-3 text-xs text-[#475569]">{ex.recorded_by}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      {fmtRp(ex.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
