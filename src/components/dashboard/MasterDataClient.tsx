"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, X } from "lucide-react";

type SupplierRow = {
  id: string;
  supplier_code: string;
  name: string;
  supplier_type: string;
  contact_person: string;
  phone: string;
  address: string;
  distance_km: number;
  contract_status: string;
  price_per_kg: number;
  transport_rate: number;
  monthly_quota_kg: number;
  notes: string;
  is_active: boolean;
};

type CustomerRow = {
  id: string;
  customer_code: string;
  name: string;
  customer_type: string;
  contact_person: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  contract_status: string;
  payment_terms: string;
  notes: string;
  is_active: boolean;
};

const SUPPLIER_TYPES = [
  { value: "PKS_SWASTA", label: "PKS Swasta" },
  { value: "PKS_BUMN", label: "PKS BUMN" },
  { value: "KEBUN_PLASMA", label: "Kebun Plasma" },
  { value: "PENGEPUL", label: "Pengepul" },
];

const CUSTOMER_TYPES = [
  { value: "B2B_PERKEBUNAN", label: "B2B Perkebunan" },
  { value: "B2B_NURSERY", label: "B2B Nursery" },
  { value: "B2B_KONTRAKTOR_LANSKAP", label: "B2B Kontraktor Lanskap" },
  { value: "B2B_INDUSTRI_ENERGI", label: "B2B Industri Energi" },
  { value: "B2C_TOKO_SAPROTAN", label: "B2C Toko Saprotan" },
  { value: "B2C_RESELLER", label: "B2C Reseller" },
  { value: "B2C_RETAIL", label: "B2C Retail" },
];

const fmtNumber = (val: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(val);

const fmtRupiah = (val: number) =>
  `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(val)}`;

export function MasterDataClient({
  initialSuppliers,
  initialCustomers,
  userRole,
}: {
  initialSuppliers: SupplierRow[];
  initialCustomers: CustomerRow[];
  userRole: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"suppliers" | "customers">("suppliers");

  const canWriteSupplier = ["DIREKTUR", "KEPALA_PRODUKSI", "ADMIN_KEUANGAN"].includes(userRole);
  const canWriteCustomer = ["DIREKTUR", "PEMASARAN", "ADMIN_KEUANGAN"].includes(userRole);

  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<SupplierRow | null>(null);
  const [supplierForm, setSupplierForm] = useState({
    supplier_code: "",
    name: "",
    supplier_type: "PKS_SWASTA",
    contact_person: "",
    phone: "",
    address: "",
    distance_km: "0",
    contract_status: "AKTIF_KONTRAK",
    price_per_kg: "120",
    transport_rate: "85",
    monthly_quota_kg: "100000",
    notes: "",
    is_active: true,
  });

  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerRow | null>(null);
  const [customerForm, setCustomerForm] = useState({
    customer_code: "",
    name: "",
    customer_type: "B2B_PERKEBUNAN",
    contact_person: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    contract_status: "KONTRAK_RUTIN",
    payment_terms: "NET_30",
    notes: "",
    is_active: true,
  });

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  function openNewSupplier() {
    setEditingSupplier(null);
    setErrorMsg("");
    setSupplierForm({
      supplier_code: "",
      name: "",
      supplier_type: "PKS_SWASTA",
      contact_person: "",
      phone: "",
      address: "",
      distance_km: "0",
      contract_status: "AKTIF_KONTRAK",
      price_per_kg: "120",
      transport_rate: "85",
      monthly_quota_kg: "100000",
      notes: "",
      is_active: true,
    });
    setSupplierModalOpen(true);
  }

  function openEditSupplier(row: SupplierRow) {
    setEditingSupplier(row);
    setErrorMsg("");
    setSupplierForm({
      supplier_code: row.supplier_code,
      name: row.name,
      supplier_type: row.supplier_type,
      contact_person: row.contact_person,
      phone: row.phone,
      address: row.address,
      distance_km: String(row.distance_km),
      contract_status: row.contract_status,
      price_per_kg: String(row.price_per_kg),
      transport_rate: String(row.transport_rate),
      monthly_quota_kg: String(row.monthly_quota_kg),
      notes: row.notes,
      is_active: row.is_active,
    });
    setSupplierModalOpen(true);
  }

  async function submitSupplier(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    try {
      const url = editingSupplier
        ? `/api/suppliers/${editingSupplier.id}`
        : "/api/suppliers";
      const method = editingSupplier ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(supplierForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal menyimpan data pemasok");
        return;
      }
      setSupplierModalOpen(false);
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan");
    } finally {
      setSaving(false);
    }
  }

  function openNewCustomer() {
    setEditingCustomer(null);
    setErrorMsg("");
    setCustomerForm({
      customer_code: "",
      name: "",
      customer_type: "B2B_PERKEBUNAN",
      contact_person: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      contract_status: "KONTRAK_RUTIN",
      payment_terms: "NET_30",
      notes: "",
      is_active: true,
    });
    setCustomerModalOpen(true);
  }

  function openEditCustomer(row: CustomerRow) {
    setEditingCustomer(row);
    setErrorMsg("");
    setCustomerForm({
      customer_code: row.customer_code,
      name: row.name,
      customer_type: row.customer_type,
      contact_person: row.contact_person,
      phone: row.phone,
      email: row.email,
      address: row.address,
      city: row.city,
      contract_status: row.contract_status,
      payment_terms: row.payment_terms,
      notes: row.notes,
      is_active: row.is_active,
    });
    setCustomerModalOpen(true);
  }

  async function submitCustomer(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    try {
      const url = editingCustomer
        ? `/api/customers/${editingCustomer.id}`
        : "/api/customers";
      const method = editingCustomer ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customerForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Gagal menyimpan data pelanggan");
        return;
      }
      setCustomerModalOpen(false);
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-jakarta)] text-2xl font-semibold text-[#0F172A]">
            Master Data Mitra
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Kelola data pemasok bahan baku jangkos dan pelanggan segmen B2B/B2C.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {tab === "suppliers" && canWriteSupplier && (
            <button
              type="button"
              onClick={openNewSupplier}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#0F4C3A] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B3A2C]"
            >
              <Plus className="h-4 w-4" />
              Tambah Pemasok
            </button>
          )}
          {tab === "customers" && canWriteCustomer && (
            <button
              type="button"
              onClick={openNewCustomer}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#0F4C3A] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B3A2C]"
            >
              <Plus className="h-4 w-4" />
              Tambah Pelanggan
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#E2E8F0]">
        <button
          type="button"
          onClick={() => setTab("suppliers")}
          className={`min-h-[44px] border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            tab === "suppliers"
              ? "border-[#0F4C3A] text-[#0F4C3A]"
              : "border-transparent text-[#475569] hover:text-[#0F172A]"
          }`}
        >
          Pemasok / Suppliers ({initialSuppliers.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("customers")}
          className={`min-h-[44px] border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
            tab === "customers"
              ? "border-[#0F4C3A] text-[#0F4C3A]"
              : "border-transparent text-[#475569] hover:text-[#0F172A]"
          }`}
        >
          Pelanggan / Customers ({initialCustomers.length})
        </button>
      </div>

      {/* Suppliers Table */}
      {tab === "suppliers" && (
        <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#475569]">
              <tr>
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Nama Pemasok</th>
                <th className="px-4 py-3">Tipe</th>
                <th className="px-4 py-3">Kontrak</th>
                <th className="px-4 py-3 text-right">Jarak (km)</th>
                <th className="px-4 py-3 text-right">Kuota/Bln (kg)</th>
                <th className="px-4 py-3 text-right">Harga/kg</th>
                <th className="px-4 py-3 text-right">Ongkos Angkut</th>
                <th className="px-4 py-3">Status</th>
                {canWriteSupplier && <th className="px-4 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {initialSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-[#475569]">
                    Belum ada data pemasok terdaftar.
                  </td>
                </tr>
              ) : (
                initialSuppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-mono text-xs font-medium text-[#0F172A]">
                      {s.supplier_code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#0F172A]">{s.name}</p>
                      <p className="text-xs text-[#475569]">
                        {s.contact_person} · {s.phone}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475569]">{s.supplier_type}</td>
                    <td className="px-4 py-3 text-xs">
                      <span
                        className={`inline-block rounded px-2 py-0.5 font-medium ${
                          s.contract_status === "AKTIF_KONTRAK"
                            ? "bg-[#52796F]/15 text-[#0F4C3A]"
                            : "bg-[#E2E8F0] text-[#475569]"
                        }`}
                      >
                        {s.contract_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {fmtNumber(s.distance_km)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {fmtNumber(s.monthly_quota_kg)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {fmtRupiah(s.price_per_kg)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {fmtRupiah(s.transport_rate)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span
                        className={`inline-block rounded px-2 py-0.5 font-medium ${
                          s.is_active
                            ? "bg-[#0F4C3A]/10 text-[#0F4C3A]"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {s.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    {canWriteSupplier && (
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEditSupplier(s)}
                          className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Customers Table */}
      {tab === "customers" && (
        <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#475569]">
              <tr>
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Nama Pelanggan</th>
                <th className="px-4 py-3">Segmen</th>
                <th className="px-4 py-3">Kota</th>
                <th className="px-4 py-3">Kontrak</th>
                <th className="px-4 py-3">Termin</th>
                <th className="px-4 py-3">Status</th>
                {canWriteCustomer && <th className="px-4 py-3 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {initialCustomers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-[#475569]">
                    Belum ada data pelanggan terdaftar.
                  </td>
                </tr>
              ) : (
                initialCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-mono text-xs font-medium text-[#0F172A]">
                      {c.customer_code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#0F172A]">{c.name}</p>
                      <p className="text-xs text-[#475569]">
                        {c.contact_person} · {c.phone}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#475569]">{c.customer_type}</td>
                    <td className="px-4 py-3 text-sm text-[#0F172A]">{c.city}</td>
                    <td className="px-4 py-3 text-xs text-[#475569]">{c.contract_status}</td>
                    <td className="px-4 py-3 text-xs font-medium text-[#0F4C3A]">
                      {c.payment_terms}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span
                        className={`inline-block rounded px-2 py-0.5 font-medium ${
                          c.is_active
                            ? "bg-[#0F4C3A]/10 text-[#0F4C3A]"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {c.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    {canWriteCustomer && (
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEditCustomer(c)}
                          className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Supplier Modal */}
      {supplierModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border border-[#E2E8F0] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="font-[family-name:var(--font-jakarta)] text-lg font-semibold text-[#0F172A]">
                {editingSupplier ? "Edit Data Pemasok" : "Tambah Pemasok Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setSupplierModalOpen(false)}
                className="rounded p-1 text-[#475569] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={submitSupplier} className="mt-4 space-y-4">
              {errorMsg && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {errorMsg}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Kode Pemasok</label>
                  <input
                    required
                    value={supplierForm.supplier_code}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, supplier_code: e.target.value })
                    }
                    placeholder="SUP-PKS-003"
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Tipe Pemasok</label>
                  <select
                    value={supplierForm.supplier_type}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, supplier_type: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  >
                    {SUPPLIER_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569]">Nama Pemasok</label>
                <input
                  required
                  value={supplierForm.name}
                  onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Kontak PIC</label>
                  <input
                    required
                    value={supplierForm.contact_person}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, contact_person: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Telepon</label>
                  <input
                    required
                    value={supplierForm.phone}
                    onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })}
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569]">Alamat</label>
                <input
                  required
                  value={supplierForm.address}
                  onChange={(e) => setSupplierForm({ ...supplierForm, address: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Status Kontrak</label>
                  <select
                    value={supplierForm.contract_status}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, contract_status: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  >
                    <option value="AKTIF_KONTRAK">AKTIF_KONTRAK</option>
                    <option value="NON_KONTRAK">NON_KONTRAK</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Jarak (km)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    value={supplierForm.distance_km}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, distance_km: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Harga/kg (Rp)</label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    required
                    value={supplierForm.price_per_kg}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, price_per_kg: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Ongkos Angkut (Rp)</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={supplierForm.transport_rate}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, transport_rate: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Kuota/Bln (kg)</label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    required
                    value={supplierForm.monthly_quota_kg}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, monthly_quota_kg: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>

              {editingSupplier && (
                <label className="flex items-center gap-2 text-sm text-[#0F172A]">
                  <input
                    type="checkbox"
                    checked={supplierForm.is_active}
                    onChange={(e) =>
                      setSupplierForm({ ...supplierForm, is_active: e.target.checked })
                    }
                  />
                  Status Pemasok Aktif
                </label>
              )}

              <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={() => setSupplierModalOpen(false)}
                  className="min-h-[44px] rounded-md border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#475569]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] rounded-md bg-[#0F4C3A] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B3A2C] disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Pemasok"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Modal */}
      {customerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border border-[#E2E8F0] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="font-[family-name:var(--font-jakarta)] text-lg font-semibold text-[#0F172A]">
                {editingCustomer ? "Edit Data Pelanggan" : "Tambah Pelanggan Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setCustomerModalOpen(false)}
                className="rounded p-1 text-[#475569] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={submitCustomer} className="mt-4 space-y-4">
              {errorMsg && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {errorMsg}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Kode Pelanggan</label>
                  <input
                    required
                    value={customerForm.customer_code}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, customer_code: e.target.value })
                    }
                    placeholder="CUST-B2B-002"
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Segmen</label>
                  <select
                    value={customerForm.customer_type}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, customer_type: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  >
                    {CUSTOMER_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569]">Nama Pelanggan</label>
                <input
                  required
                  value={customerForm.name}
                  onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Kontak PIC</label>
                  <input
                    required
                    value={customerForm.contact_person}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, contact_person: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Telepon</label>
                  <input
                    required
                    value={customerForm.phone}
                    onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Email (Opsional)</label>
                  <input
                    type="email"
                    value={customerForm.email}
                    onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Kota</label>
                  <input
                    required
                    value={customerForm.city}
                    onChange={(e) => setCustomerForm({ ...customerForm, city: e.target.value })}
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#475569]">Alamat</label>
                <input
                  required
                  value={customerForm.address}
                  onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Status Kontrak</label>
                  <select
                    value={customerForm.contract_status}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, contract_status: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  >
                    <option value="KONTRAK_RUTIN">KONTRAK_RUTIN</option>
                    <option value="REGULER">REGULER</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#475569]">Termin Pembayaran</label>
                  <select
                    value={customerForm.payment_terms}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, payment_terms: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm"
                  >
                    <option value="COD">COD</option>
                    <option value="NET_14">NET_14</option>
                    <option value="NET_30">NET_30</option>
                  </select>
                </div>
              </div>

              {editingCustomer && (
                <label className="flex items-center gap-2 text-sm text-[#0F172A]">
                  <input
                    type="checkbox"
                    checked={customerForm.is_active}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, is_active: e.target.checked })
                    }
                  />
                  Status Pelanggan Aktif
                </label>
              )}

              <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={() => setCustomerModalOpen(false)}
                  className="min-h-[44px] rounded-md border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#475569]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] rounded-md bg-[#0F4C3A] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B3A2C] disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Pelanggan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
