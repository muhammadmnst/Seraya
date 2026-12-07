"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, KeyRound, Loader2, LogIn, UserCheck } from "lucide-react";

interface DemoAccount {
  role: string;
  label: string;
  email: string;
  password: string;
  scope: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "DIREKTUR",
    label: "Direktur",
    email: "direktur@seraya.co.id",
    password: "Seraya2026!",
    scope: "Executive Dashboard",
  },
  {
    role: "KEPALA_PRODUKSI",
    label: "Kepala Produksi",
    email: "kepala.produksi@seraya.co.id",
    password: "Seraya2026!",
    scope: "Produksi & QC",
  },
  {
    role: "PETUGAS_PRODUKSI",
    label: "Petugas Produksi",
    email: "petugas.produksi@seraya.co.id",
    password: "Seraya2026!",
    scope: "Batch & Rendemen",
  },
  {
    role: "PETUGAS_GUDANG",
    label: "Petugas Gudang",
    email: "petugas.gudang@seraya.co.id",
    password: "Seraya2026!",
    scope: "Timbangan & Stok",
  },
  {
    role: "PEMASARAN",
    label: "Pemasaran",
    email: "pemasaran@seraya.co.id",
    password: "Seraya2026!",
    scope: "Order B2B/B2C",
  },
  {
    role: "ADMIN_KEUANGAN",
    label: "Admin Keuangan",
    email: "keuangan@seraya.co.id",
    password: "Seraya2026!",
    scope: "HPP & Biaya",
  },
  {
    role: "SUPPLIER",
    label: "Supplier PKS",
    email: "supplier@pksmitra.co.id",
    password: "Seraya2026!",
    scope: "Portal DO Supplier",
  },
];

export function LoginSection() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleDemoFill(account: DemoAccount) {
    setEmail(account.email);
    setPassword(account.password);
    setSelectedRole(account.role);
    setError(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.redirectTo) {
        setError(
          "Email atau kata sandi tidak valid. Periksa kembali kredensial Anda atau gunakan tombol Isi Demo Cepat di bawah."
        );
        setLoading(false);
        return;
      }

      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError(
        "Email atau kata sandi tidak valid. Periksa kembali kredensial Anda atau gunakan tombol Isi Demo Cepat di bawah."
      );
      setLoading(false);
    }
  }

  return (
    <section id="login" className="bg-surface-muted py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Login Form */}
          <div className="rounded-2xl border border-border bg-white p-6 lg:col-span-5 lg:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F4C3A] text-white">
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#52796F]">
                  Akses Workspace
                </p>
                <h2 className="font-heading text-2xl font-semibold leading-[1.2] text-ink">
                  Masuk ke SIM
                </h2>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Masuk menggunakan akun internal PT SERAYA JANGKOS atau akun mitra Supplier PKS.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/5 p-3.5 text-sm text-[#DC2626]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-semibold text-ink"
                >
                  Email
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@seraya.co.id"
                  className="mt-1.5 block w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-ink"
                >
                  Kata Sandi
                </label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 block w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/20"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F4C3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B3B2D] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>Masuk ke Workspace</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* 7-Role One-Click Demo Fill */}
          <div className="rounded-2xl border border-border bg-white p-6 lg:col-span-7 lg:p-8">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#52796F]">
                  Evaluasi &amp; Simulasi RBAC
                </p>
                <h3 className="mt-1 font-heading text-xl font-semibold text-ink">
                  Isi Demo Cepat (7 Role)
                </h3>
              </div>
              <UserCheck className="h-5 w-5 text-[#0F4C3A]" aria-hidden="true" />
            </div>

            <p className="mt-2 text-sm text-ink-muted">
              Klik salah satu peran di bawah untuk mengisi email dan kata sandi demo secara
              otomatis, lalu tekan <strong className="font-semibold text-ink">Masuk ke Workspace</strong>.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((account) => {
                const isSelected = selectedRole === account.role;
                const isSupplier = account.role === "SUPPLIER";

                return (
                  <button
                    key={account.role}
                    type="button"
                    onClick={() => handleDemoFill(account)}
                    className={`flex min-h-[44px] flex-col items-start justify-center rounded-xl border p-3.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A] ${
                      isSelected
                        ? "border-[#0F4C3A] bg-[#0F4C3A]/5"
                        : "border-border bg-surface-muted hover:border-[#52796F] hover:bg-white"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-heading text-sm font-semibold text-ink">
                        {account.label}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          isSupplier
                            ? "bg-[#B45309]/10 text-[#B45309]"
                            : "bg-[#0F4C3A]/10 text-[#0F4C3A]"
                        }`}
                      >
                        {account.role}
                      </span>
                    </div>
                    <span className="mt-1 text-xs text-ink-muted">
                      {account.scope} • {account.email}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
