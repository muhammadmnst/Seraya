import Link from "next/link";
import { ArrowRight, Recycle } from "lucide-react";

export function HeroSection() {
  return (
    <section className="bg-[#F5F0E4] text-[#12301F]">
      <div className="mx-auto max-w-[1232px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E3EBCB] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#12301F]">
              <Recycle className="h-4 w-4 text-[#3E6B52]" aria-hidden="true" />
              <span>Ekonomi Sirkular Limbah Kelapa Sawit</span>
            </div>

            <h1 className="mt-6 font-heading text-4xl font-extrabold leading-[1.06] tracking-[-0.02em] text-[#12301F] sm:text-5xl lg:text-[56px]">
              Dari Jangkos Hari Ini, Untuk Lingkungan yang Lebih Baik.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#3F5446] sm:text-lg">
              PT SERAYA JANGKOS mengolah tandan kosong kelapa sawit menjadi produk bernilai ekonomi
              dan ramah lingkungan berbasis ekonomi sirkular.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/login"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#12301F] px-7 py-3 text-sm font-bold text-[#F5F0E4] transition-colors hover:bg-[#1C4630] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2A33A]"
              >
                <span>Masuk SIM</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#produk"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-[#12301F] px-7 py-3 text-sm font-bold text-[#12301F] transition-colors hover:bg-[#12301F]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12301F]"
              >
                Lihat Produk
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex flex-col items-center gap-4 rounded-[40px] bg-[#12301F] p-8 text-[#F5F0E4]">
              <svg
                viewBox="0 0 360 330"
                className="w-full max-w-[360px]"
                role="img"
                aria-label="Siklus sirkular: pasokan jangkos, pengolahan, distribusi, kembali ke kebun"
              >
                <circle
                  cx="180"
                  cy="165"
                  r="110"
                  fill="none"
                  stroke="#3E6B52"
                  strokeWidth="2"
                  strokeDasharray="4 8"
                  style={{ transformOrigin: "180px 165px" }}
                  className="animate-[spin_28s_linear_infinite]"
                />
                <circle
                  cx="180"
                  cy="165"
                  r="62"
                  fill="#1C4630"
                  className="animate-pulse"
                />
                <text
                  x="180"
                  y="160"
                  textAnchor="middle"
                  fill="#F2A33A"
                  fontFamily="var(--font-heading), sans-serif"
                  fontWeight="800"
                  fontSize="22"
                >
                  Sirkular
                </text>
                <text
                  x="180"
                  y="182"
                  textAnchor="middle"
                  fill="#CFE0C4"
                  fontFamily="var(--font-sans), sans-serif"
                  fontSize="12"
                >
                  tanpa limbah
                </text>

                <g
                  style={{ transformOrigin: "180px 55px", animationDelay: "0s" }}
                  className="animate-[nodePopGlow_3.6s_ease-in-out_infinite]"
                >
                  <circle cx="180" cy="55" r="28" fill="#F2A33A" />
                  <text
                    x="180"
                    y="60"
                    textAnchor="middle"
                    fill="#12301F"
                    fontFamily="var(--font-heading), sans-serif"
                    fontWeight="800"
                    fontSize="16"
                  >
                    01
                  </text>
                </g>

                <g
                  style={{ transformOrigin: "275px 220px", animationDelay: "1.2s" }}
                  className="animate-[nodeFloat_3.6s_ease-in-out_infinite]"
                >
                  <circle cx="275" cy="220" r="28" fill="#CFE0C4" />
                  <text
                    x="275"
                    y="225"
                    textAnchor="middle"
                    fill="#12301F"
                    fontFamily="var(--font-heading), sans-serif"
                    fontWeight="800"
                    fontSize="16"
                  >
                    02
                  </text>
                </g>

                <g
                  style={{ transformOrigin: "85px 220px", animationDelay: "2.4s" }}
                  className="animate-[nodeTilt_3.6s_ease-in-out_infinite]"
                >
                  <circle cx="85" cy="220" r="28" fill="#E9856B" />
                  <text
                    x="85"
                    y="225"
                    textAnchor="middle"
                    fill="#12301F"
                    fontFamily="var(--font-heading), sans-serif"
                    fontWeight="800"
                    fontSize="16"
                  >
                    03
                  </text>
                </g>

                <text
                  x="180"
                  y="18"
                  textAnchor="middle"
                  fill="#F5F0E4"
                  fontFamily="var(--font-sans), sans-serif"
                  fontWeight="600"
                  fontSize="13"
                >
                  Pasokan
                </text>
                <text
                  x="300"
                  y="272"
                  textAnchor="middle"
                  fill="#F5F0E4"
                  fontFamily="var(--font-sans), sans-serif"
                  fontWeight="600"
                  fontSize="13"
                >
                  Pengolahan
                </text>
                <text
                  x="60"
                  y="272"
                  textAnchor="middle"
                  fill="#F5F0E4"
                  fontFamily="var(--font-sans), sans-serif"
                  fontWeight="600"
                  fontSize="13"
                >
                  Distribusi
                </text>
              </svg>

              <div className="flex flex-wrap justify-center gap-2">
                {["Kompos", "Mulsa", "Media tanam", "Briket"].map((tag, idx) => (
                  <span
                    key={tag}
                    style={{ animationDelay: `${idx * 1}s` }}
                    className="rounded-full bg-[#1C4630] px-3.5 py-1.5 text-xs font-semibold text-[#F5F0E4] transition-transform duration-200 hover:scale-105 animate-[pillWave_4s_ease-in-out_infinite]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
