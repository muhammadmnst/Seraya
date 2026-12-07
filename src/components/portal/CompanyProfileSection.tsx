import { Users } from "lucide-react";

const TUJUAN_USAHA = [
  {
    number: "01",
    title: "Pengolahan Limbah Jangkos Berkelanjutan",
    description:
      "Mengurangi timbulan limbah tandan kosong kelapa sawit (jangkos) melalui proses pengomposan dan pencacahan terukur.",
  },
  {
    number: "02",
    title: "Produksi Pupuk & Biomassa Bernilai Ekonomi",
    description:
      "Menghasilkan kompos organik, mulsa tanaman, media tanam, serta briket biomassa berkualitas tinggi untuk sektor agribisnis dan energi.",
  },
  {
    number: "03",
    title: "Kemitraan Transparan dengan PKS & Petani",
    description:
      "Membangun rantai pasok adil bersama Pabrik Kelapa Sawit (PKS) dan kebun mitra melalui pencatatan timbangan otomatis.",
  },
  {
    number: "04",
    title: "Pemberdayaan Tenaga Kerja Lokal & K3",
    description:
      "Membuka lapangan kerja hijau bagi masyarakat sekitar pabrik dengan standar keselamatan dan kesehatan kerja (K3) yang disiplin.",
  },
];

const VALUE_CHAIN_STEPS = [
  {
    step: "01",
    title: "PKS & Kebun Supplier",
    detail: "Pengajuan Delivery Order (DO) jangkos segar dari mitra PKS dan kebun kelapa sawit.",
  },
  {
    step: "02",
    title: "Timbangan Otomatis",
    detail: "Penangkapan berat bruto, tara, dan neto (kg) secara otomatis langsung dari weighbridge.",
  },
  {
    step: "03",
    title: "Produksi & QC",
    detail: "Fermentasi, pencacahan, pemantauan susut, rendemen, dan perhitungan HPP per batch.",
  },
  {
    step: "04",
    title: "Pasar B2B/B2C",
    detail: "Distribusi produk jadi ke perkebunan B2B, mitra ritel, dan konsumen akhir.",
  },
];

export function CompanyProfileSection() {
  return (
    <section id="tentang-kami" className="bg-surface-muted py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Left Column: Editorial Profile & Pemberdayaan Tenaga Kerja Lokal */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-white p-6 lg:p-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-[#52796F]">
                Profil Perusahaan
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold leading-[1.2] text-ink">
                PT SERAYA JANGKOS
              </h2>
              <p className="mt-4 max-w-prose text-base leading-relaxed text-ink-muted">
                PT SERAYA JANGKOS adalah perusahaan pengolah limbah tandan kosong kelapa sawit
                (jangkos) menjadi produk bernilai ekonomi dan ramah lingkungan berbasis ekonomi
                sirkular. Seluruh proses operasional dikelola secara terintegrasi dari hulu ke
                hilir untuk menjamin ketertelusuran bahan baku, akurasi rendemen, dan mutu produk
                jadi.
              </p>

              <blockquote className="mt-6 rounded-xl border-l-4 border-[#0F4C3A] bg-surface-muted p-4 text-sm font-semibold leading-relaxed text-ink">
                &ldquo;Jangkos Bernilai, Lingkungan Lestari, Masa Depan Berseri bersama SERAYA&rdquo;
              </blockquote>
            </div>

            <div className="mt-8 rounded-xl border border-[#52796F]/25 bg-[#0F4C3A]/5 p-5">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0F4C3A] text-white">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-heading text-base font-semibold text-ink">
                    Pemberdayaan Tenaga Kerja Lokal
                  </h3>
                  <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-ink-muted">
                    Lebih dari sekadar pengolahan limbah, PT SERAYA JANGKOS memberdayakan tenaga
                    kerja lokal di sekitar wilayah operasional kebun dan pabrik untuk berperan aktif
                    dalam produksi, pengawasan mutu, dan distribusi logistik.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 4 Tujuan Usaha */}
          <div className="rounded-2xl border border-border bg-white p-6 lg:p-8">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#52796F]">
              Mandat Operasional
            </p>
            <h2 className="mt-2 font-heading text-2xl font-semibold leading-[1.2] text-ink">
              4 Tujuan Usaha
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {TUJUAN_USAHA.map((item) => (
                <div
                  key={item.number}
                  className="flex flex-col justify-start rounded-xl border border-border border-t-2 border-t-[#0F4C3A]/35 bg-surface-muted p-5 transition-colors hover:border-[#52796F]/50 hover:border-t-[#0F4C3A]"
                >
                  <h3 className="font-heading text-base font-semibold leading-snug text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Subsection: Alur Rantai Nilai */}
        <div id="rantai-nilai" className="mt-12 rounded-2xl border border-border bg-white p-6 lg:p-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#52796F]">
              Rantai Nilai Terintegrasi
            </p>
            <h2 className="mt-1 font-heading text-2xl font-semibold leading-[1.2] text-ink">
              Alur Rantai Nilai (Ekonomi Sirkular Kelapa Sawit)
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {VALUE_CHAIN_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col justify-start rounded-xl border border-border border-l-4 border-l-[#52796F] bg-surface-muted p-5"
              >
                <h3 className="font-heading text-base font-semibold leading-snug text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
