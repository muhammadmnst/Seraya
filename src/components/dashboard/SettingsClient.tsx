"use client";

import { useState } from "react";
import { ShieldCheck, UserPlus, KeyRound, Trash2, Users } from "lucide-react";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
};

const ROLE_GROUPS = [
  {
    role: "DIREKTUR",
    label: "Direktur Utama",
    access: "Akses penuh seluruh modul, persetujuan strategis, dan manajemen akun user.",
  },
  {
    role: "KEPALA_PRODUKSI",
    label: "Kepala Produksi",
    access: "Monitoring DO, timbangan, alokasi batch IPO, QC, dan laporan rendemen.",
  },
  {
    role: "PETUGAS_PRODUKSI",
    label: "Petugas Produksi",
    access: "Input batch produksi, pencatatan hasil olahan, dan kontrol mutu harian.",
  },
  {
    role: "PETUGAS_GUDANG",
    label: "Petugas Gudang",
    access: "Verifikasi penerimaan timbangan, mutasi stok bahan baku & produk jadi.",
  },
  {
    role: "PEMASARAN",
    label: "Tim Pemasaran",
    access: "Pengelolaan pelanggan B2B/B2C, pesanan penjualan, dan katalog produk.",
  },
  {
    role: "ADMIN_KEUANGAN",
    label: "Admin Keuangan",
    access: "Pencatatan biaya operasional, HPP, penagihan penjualan, dan manajemen akun.",
  },
  {
    role: "SUPPLIER",
    label: "Supplier (Mitra PKS)",
    access: "Portal khusus supplier untuk pengajuan Delivery Order (DO) dan pantau status.",
  },
];

const ROLE_LABEL_MAP: Record<string, string> = Object.fromEntries(
  ROLE_GROUPS.map((g) => [g.role, g.label])
);

export function SettingsClient({
  initialUsers,
  currentUserId,
  canManage,
  isDirector,
}: {
  initialUsers: UserRow[];
  currentUserId: string;
  canManage: boolean;
  isDirector: boolean;
}) {
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [activeTab, setActiveTab] = useState<"accounts" | "groups">("accounts");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("PETUGAS_PRODUKSI");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: data.error ?? "Gagal menambah akun." });
      } else {
        setUsers((prev) => [...prev, data.user]);
        setName("");
        setEmail("");
        setPassword("");
        setMessage({ type: "ok", text: "Akun user baru berhasil ditambahkan." });
      }
    } catch {
      setMessage({ type: "err", text: "Terjadi kesalahan jaringan." });
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleChange(userId: string, newRole: string) {
    setMessage(null);
    const res = await fetch(`/api/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: newRole }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage({ type: "err", text: data.error ?? "Gagal mengubah grup user." });
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    setMessage({ type: "ok", text: "Grup / role user berhasil diperbarui." });
  }

  async function handleResetPassword(userId: string, userName: string) {
    const newPassword = window.prompt(`Masukkan password baru untuk ${userName} (min. 6 karakter):`);
    if (!newPassword) return;
    if (newPassword.length < 6) {
      setMessage({ type: "err", text: "Password minimal 6 karakter." });
      return;
    }
    const res = await fetch(`/api/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage({ type: "err", text: data.error ?? "Gagal mereset password." });
      return;
    }
    setMessage({ type: "ok", text: `Password untuk ${userName} berhasil diperbarui.` });
  }

  async function handleDeleteUser(userId: string, userName: string) {
    if (!window.confirm(`Hapus akun ${userName}?`)) return;
    const res = await fetch(`/api/users/${userId}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setMessage({ type: "err", text: data.error ?? "Gagal menghapus akun." });
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    setMessage({ type: "ok", text: `Akun ${userName} telah dihapus.` });
  }

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("accounts")}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
            activeTab === "accounts"
              ? "bg-[#0F4C3A] text-white"
              : "border border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]"
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Akun User ({users.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("groups")}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
            activeTab === "groups"
              ? "bg-[#0F4C3A] text-white"
              : "border border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]"
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Grup &amp; Hak Akses ({ROLE_GROUPS.length})</span>
        </button>
      </div>

      {message && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            message.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      {activeTab === "accounts" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {canManage && (
            <form
              onSubmit={handleCreateUser}
              className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-4"
            >
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-[#0F4C3A]" />
                <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
                  Tambah Akun User
                </h2>
              </div>
              <div className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#475569]">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569]">Email Login</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@serayajangkos.co.id"
                    className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569]">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569]">
                    Grup / Role Autentikasi
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#0F4C3A] focus:outline-none"
                  >
                    {ROLE_GROUPS.map((g) => (
                      <option key={g.role} value={g.role}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-[#0F4C3A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B3B2D] disabled:opacity-50"
                >
                  {loading ? "Menyimpan..." : "Buat Akun"}
                </button>
              </div>
            </form>
          )}

          <div
            className={`rounded-xl border border-[#E2E8F0] bg-white p-5 ${
              canManage ? "lg:col-span-8" : "lg:col-span-12"
            }`}
          >
            <h2 className="font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
              Daftar Akun Terdaftar
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[#0F4C3A] text-white">
                    <th className="rounded-tl-lg px-3 py-2.5 font-semibold">Nama</th>
                    <th className="px-3 py-2.5 font-semibold">Email</th>
                    <th className="px-3 py-2.5 font-semibold">Grup / Role</th>
                    {canManage && (
                      <th className="rounded-tr-lg px-3 py-2.5 text-right font-semibold">Aksi</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {users.map((u, idx) => (
                    <tr key={u.id} className={idx % 2 === 1 ? "bg-[#F4F7F5]" : "bg-white"}>
                      <td className="px-3 py-2.5 font-medium text-[#0F172A]">
                        {u.name}
                        {u.id === currentUserId && (
                          <span className="ml-2 rounded bg-[#0F4C3A]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#0F4C3A]">
                            Anda
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-[#475569]">{u.email}</td>
                      <td className="px-3 py-2.5">
                        {canManage ? (
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            className="rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-xs font-medium text-[#0F172A]"
                          >
                            {ROLE_GROUPS.map((g) => (
                              <option key={g.role} value={g.role}>
                                {g.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="rounded-full bg-[#0F4C3A]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0F4C3A]">
                            {ROLE_LABEL_MAP[u.role] ?? u.role}
                          </span>
                        )}
                      </td>
                      {canManage && (
                        <td className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleResetPassword(u.id, u.name)}
                              title="Reset Password"
                              className="rounded-md border border-[#E2E8F0] p-1.5 text-[#475569] hover:bg-slate-50 hover:text-[#0F4C3A]"
                            >
                              <KeyRound className="h-3.5 w-3.5" />
                            </button>
                            {isDirector && u.id !== currentUserId && (
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u.id, u.name)}
                                title="Hapus Akun"
                                className="rounded-md border border-[#E2E8F0] p-1.5 text-[#475569] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROLE_GROUPS.map((group) => {
            const count = users.filter((u) => u.role === group.role).length;
            return (
              <div
                key={group.role}
                className="rounded-xl border border-[#E2E8F0] bg-white p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#0F4C3A]/10 px-2.5 py-1 text-xs font-semibold text-[#0F4C3A]">
                    {group.role}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-[#475569]">
                    {count} Akun
                  </span>
                </div>
                <h3 className="mt-3 font-[family-name:var(--font-jakarta)] text-base font-semibold text-[#0F172A]">
                  {group.label}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                  {group.access}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
