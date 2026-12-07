import { ArrowRight, Recycle, ShieldCheck } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0F4C3A] via-[#135944] to-[#0B382B] text-white">
      {/* Local geometric circular-economy SVG motif (no external image hotlinks) */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        aria-hidden="true"
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 1440 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle
            cx="1160"
            cy="280"
            r="260"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeDasharray="10 10"
          />
          <circle cx="1160" cy="280" r="180" stroke="#52796F" strokeWidth="2" />
          <circle cx="1160" cy="280" r="96" stroke="#FFFFFF" strokeWidth="1.5" />
          <path
            d="M1160 120C1215 170 1245 230 1245 280C1245 330 1215 390 1160 440C1105 390 1075 330 1075 280C1075 230 1105 170 1160 120Z"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <path
            d="M1000 280C1050 225 1110 195 1160 195C1210 195 1270 225 1320 280C1270 335 1210 365 1160 365C1110 365 1050 335 1000 280Z"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-white/95">
              <Recycle className="h-4 w-4 text-emerald-200" aria-hidden="true" />
              <span>Ekonomi Sirkular Limbah Kelapa Sawit</span>
            </div>

            <h1 className="mt-6 font-heading text-[32px] font-semibold leading-[1.2] tracking-tight text-white sm:text-[40px]">
              Dari Jangkos Hari Ini, Untuk Lingkungan yang Lebih Baik
            </h1>

            <p className="mt-4 max-w-prose text-base leading-relaxed text-emerald-50/90 sm:text-lg">
              Jangkos Bernilai, Lingkungan Lestari, Masa Depan Berseri bersama SERAYA.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#login"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#0F4C3A] transition-colors hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]"
              >
                <span>Masuk SIM</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#produk"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Lihat Produk
              </a>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-emerald-100">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-heading text-sm font-semibold text-white">
                    Ketertelusuran End-to-End
                  </p>
                  <p className="text-xs text-emerald-100/80">
                    Timbangan Otomatis &amp; HPP Real-Time
                  </p>
                </div>
              </div>
              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-4">
                <div>
                  <dt className="text-xs text-emerald-100/80">Produk Olahan</dt>
                  <dd className="mt-1 font-heading text-2xl font-semibold tabular-nums text-white">
                    4
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-emerald-100/80">Integrasi Peran</dt>
                  <dd className="mt-1 font-heading text-2xl font-semibold tabular-nums text-white">
                    7 Role
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
