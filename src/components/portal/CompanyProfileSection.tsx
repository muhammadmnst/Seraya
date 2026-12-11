import { ScrollReveal } from "@/components/portal/ScrollReveal";

const TUJUAN_USAHA = [
  {
    number: "1",
    title: "Pengolahan Limbah Jangkos Berkelanjutan",
    description:
      "Mengurangi timbulan jangkos lewat pengomposan dan pencacahan terukur.",
    cardClass: "bg-[#F5F0E4] text-[#12301F]",
    badgeClass: "bg-[#12301F] text-[#F2A33A]",
    descClass: "text-[#3F5446]",
  },
  {
    number: "2",
    title: "Pupuk & Biomassa Bernilai Ekonomi",
    description:
      "Kompos organik, mulsa, media tanam, dan briket biomassa untuk agribisnis dan energi.",
    cardClass: "bg-[#12301F] text-[#F5F0E4]",
    badgeClass: "bg-[#F2A33A] text-[#12301F]",
    descClass: "text-[#CFE0C4]",
  },
  {
    number: "3",
    title: "Kemitraan Transparan dengan PKS & Petani",
    description:
      "Rantai pasok adil bersama PKS dan kebun mitra lewat pencatatan timbangan otomatis.",
    cardClass: "bg-[#F5F0E4] text-[#12301F]",
    badgeClass: "bg-[#12301F] text-[#F2A33A]",
    descClass: "text-[#3F5446]",
  },
  {
    number: "4",
    title: "Tenaga Kerja Lokal & K3",
    description:
      "Lapangan kerja hijau bagi masyarakat sekitar pabrik dengan standar K3 yang disiplin.",
    cardClass: "bg-[#F2A33A] text-[#12301F]",
    badgeClass: "bg-[#12301F] text-[#F5F0E4]",
    descClass: "text-[#2A2410]",
  },
];

const VALUE_CHAIN_STEPS = [
  {
    step: "01",
    title: "Pasokan Jangkos",
    detail:
      "Penerimaan tandan kosong segar dari mitra PKS dan kebun lewat Delivery Order (DO) terverifikasi.",
    borderClass: "border-t-[#F2A33A]",
    numClass: "text-[#F2A33A]",
  },
  {
    step: "02",
    title: "Pengolahan & Kontrol Mutu",
    detail:
      "Pencacahan, fermentasi, dan pengawasan kualitas di setiap batch agar rendemen dan mutu tetap konsisten.",
    borderClass: "border-t-[#3E6B52]",
    numClass: "text-[#3E6B52]",
  },
  {
    step: "03",
    title: "Distribusi Produk Jadi",
    detail:
      "Penyaluran kompos, mulsa, media tanam, dan briket ke mitra perkebunan, ritel, maupun konsumen akhir.",
    borderClass: "border-t-[#E9856B]",
    numClass: "text-[#B8472B]",
  },
];

export function CompanyProfileSection() {
  return (
    <>
      {/* TENTANG + TUJUAN */}
      <section id="tentang-kami" className="bg-[#E3EBCB] py-20 text-[#12301F]">
        <div className="mx-auto max-w-[1232px] px-4 sm:px-6 lg:px-8">
          <div className="mb-12 grid grid-cols-1 items-end gap-8 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.08em] text-[#3F5446]">
                Profil Perusahaan
              </p>
              <h2 className="mt-3 font-heading text-3xl font-extrabold leading-[1.05] tracking-[-0.02em] text-[#12301F] sm:text-5xl">
                Mengolah limbah, menumbuhkan nilai.
              </h2>
            </div>
            <p className="text-base leading-relaxed text-[#2C4535] sm:text-lg">
              PT SERAYA JANGKOS mengolah tandan kosong kelapa sawit menjadi produk bernilai ekonomi
              dan ramah lingkungan. Seluruh proses dikelola terintegrasi dari hulu ke hilir demi
              ketertelusuran bahan baku, akurasi rendemen, dan mutu produk jadi.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TUJUAN_USAHA.map((item, idx) => (
              <ScrollReveal key={item.number} delayMs={idx * 90}>
                <div
                  className={`h-full rounded-[28px] p-7 transition-transform duration-300 hover:-translate-y-1 ${item.cardClass}`}
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl font-heading text-xl font-extrabold ${item.badgeClass}`}
                  >
                    {item.number}
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-bold leading-snug">
                    {item.title}
                  </h3>
                  <p className={`mt-2 text-sm leading-relaxed ${item.descClass}`}>
                    {item.description}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ALUR PRODUKSI */}
      <section id="rantai-nilai" className="bg-[#F5F0E4] py-20 text-[#12301F]">
        <div className="mx-auto max-w-[1232px] px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.08em] text-[#3F5446]">
            Alur Produksi
          </p>
          <h2 className="mt-3 max-w-2xl font-heading text-3xl font-extrabold leading-[1.05] tracking-[-0.02em] text-[#12301F] sm:text-5xl">
            Tiga langkah dari kebun, kembali ke kebun.
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {VALUE_CHAIN_STEPS.map((item, index) => (
              <ScrollReveal key={item.step} delayMs={index * 120}>
                <div
                  className={`border-t-[6px] pt-5 transition-transform duration-300 hover:-translate-y-1.5 ${item.borderClass}`}
                >
                  <div className={`font-heading text-[56px] font-extrabold leading-none ${item.numClass}`}>
                    {item.step}
                  </div>
                  <h3 className="mt-3 font-heading text-2xl font-bold leading-snug text-[#12301F]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#3F5446] sm:text-base">
                    {item.detail}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
