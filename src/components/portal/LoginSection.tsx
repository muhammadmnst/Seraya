"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, KeyRound, Loader2, LogIn } from "lucide-react";

export function LoginSection() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        setError("Email atau kata sandi tidak valid. Periksa kembali kredensial Anda.");
        setLoading(false);
        return;
      }

      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError("Email atau kata sandi tidak valid. Periksa kembali kredensial Anda.");
      setLoading(false);
    }
  }

  return (
    <section id="login" className="bg-[#F5F0E4] py-12">
      <div className="mx-auto max-w-[1232px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md rounded-[32px] border border-[#12301F]/10 bg-white p-7 shadow-sm lg:p-9">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#12301F] text-[#F2A33A]">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#3E6B52]">
                Akses Workspace
              </p>
              <h2 className="font-heading text-2xl font-extrabold leading-[1.15] text-[#12301F]">
                Masuk ke SIM
              </h2>
            </div>
          </div>

          <p className="mt-3.5 text-sm leading-relaxed text-[#3F5446]">
            Masuk menggunakan akun internal PT SERAYA JANGKOS atau akun mitra Supplier.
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
                placeholder="nama@serayajangkos.co.id"
                className="mt-1.5 block w-full rounded-2xl border border-[#12301F]/15 bg-[#F5F0E4]/40 px-4 py-3 text-sm text-[#12301F] placeholder:text-[#3F5446]/60 focus:border-[#12301F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#12301F]/15"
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
                className="mt-1.5 block w-full rounded-2xl border border-[#12301F]/15 bg-[#F5F0E4]/40 px-4 py-3 text-sm text-[#12301F] placeholder:text-[#3F5446]/60 focus:border-[#12301F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#12301F]/15"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#12301F] px-6 py-3 text-sm font-bold text-[#F5F0E4] transition-colors hover:bg-[#1C4630] disabled:cursor-not-allowed disabled:opacity-70"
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
      </div>
    </section>
  );
}
