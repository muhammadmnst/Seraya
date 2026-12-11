"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { ScrollReveal } from "@/components/portal/ScrollReveal";

type ProductPhase = "ALL" | "FASE_1" | "FASE_2";

interface ProductItem {
  id: string;
  name: string;
  phase: "FASE_1" | "FASE_2";
  phaseLabel: string;
  category: string;
  description: string;
  pricePerKg: string;
  packSizeKg: string;
  image: string;
}

const PRODUCTS: ProductItem[] = [
  {
    id: "kompos-organik",
    name: "Kompos Organik Jangkos",
    phase: "FASE_1",
    phaseLabel: "Fase 1 — B2B",
    category: "Pupuk Organik Padat",
    description:
      "Pupuk kompos matang hasil fermentasi jangkos kaya unsur hara makro dan mikro untuk meningkatkan kesuburan tanah perkebunan.",
    pricePerKg: "Rp 1.250",
    packSizeKg: "50 kg",
    image: "/images/products/kompos-organik.jpg",
  },
  {
    id: "mulsa-tanaman",
    name: "Mulsa Tanaman",
    phase: "FASE_1",
    phaseLabel: "Fase 1 — B2B",
    category: "Penutup Tanah Organik",
    description:
      "Serat jangkos tercacah untuk menjaga kelembapan tanah, menekan pertumbuhan gulma, dan melindungi perakaran kelapa sawit.",
    pricePerKg: "Rp 850",
    packSizeKg: "40 kg",
    image: "/images/products/mulsa-tanaman.jpg",
  },
  {
    id: "media-tanam",
    name: "Media Tanam",
    phase: "FASE_1",
    phaseLabel: "Fase 1 — B2B",
    category: "Hortikultura & Pembibitan",
    description:
      "Campuran jangkos terkompos dengan porositas optimal untuk pembibitan kelapa sawit (nursery) dan tanaman hortikultura.",
    pricePerKg: "Rp 1.800",
    packSizeKg: "25 kg",
    image: "/images/products/media-tanam.jpg",
  },
  {
    id: "briket-biomassa",
    name: "Briket Biomassa",
    phase: "FASE_2",
    phaseLabel: "Fase 2 — Ekspansi",
    category: "Energi Terbarukan",
    description:
      "Bahan bakar padat bernilai kalor tinggi dari serat jangkos kering sebagai substitusi batu bara untuk boiler industri.",
    pricePerKg: "Rp 2.600",
    packSizeKg: "20 kg",
    image: "/images/products/briket-biomassa.jpg",
  },
];

const FILTER_TABS: { key: ProductPhase; label: string }[] = [
  { key: "ALL", label: "Semua Produk" },
  { key: "FASE_1", label: "Fase 1 — B2B" },
  { key: "FASE_2", label: "Fase 2 — Ekspansi" },
];

export function ProductCatalogSection() {
  const [activeFilter, setActiveFilter] = useState<ProductPhase>("ALL");

  const filteredProducts =
    activeFilter === "ALL"
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.phase === activeFilter);

  return (
    <section id="produk" className="bg-[#12301F] py-20 text-[#F5F0E4]">
      <div className="mx-auto max-w-[1232px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.08em] text-[#CFE0C4]">
              Katalog Produk
            </p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-[1.05] tracking-[-0.02em] text-[#F5F0E4] sm:text-5xl">
              Produk olahan jangkos
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter Fase Produk"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`inline-flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2A33A] ${
                    isActive
                      ? "bg-[#F2A33A] text-[#12301F]"
                      : "bg-[#1C4630] text-[#CFE0C4] hover:bg-[#265B3F] hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-[28px] border border-dashed border-[#3E6B52] bg-[#1C4630]/50 p-10 text-center">
            <Package className="mx-auto h-10 w-10 text-[#CFE0C4]" aria-hidden="true" />
            <h3 className="mt-4 font-heading text-lg font-semibold text-[#F5F0E4]">
              Produk tidak ditemukan pada kategori ini
            </h3>
            <button
              type="button"
              onClick={() => setActiveFilter("ALL")}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#F2A33A] px-6 text-sm font-bold text-[#12301F]"
            >
              Tampilkan Semua Produk
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product, idx) => {
              const isPhase2 = product.phase === "FASE_2";

              return (
                <ScrollReveal key={product.id} delayMs={idx * 90} className="h-full">
                  <article
                    className="group flex h-full flex-col justify-between rounded-[24px] bg-[#F5F0E4] p-5 text-[#12301F] transition-transform duration-300 hover:-translate-y-1.5"
                  >
                  <div>
                    <div className="mb-4 overflow-hidden rounded-2xl bg-[#E3EBCB]">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                        isPhase2
                          ? "bg-[#F2A33A] text-[#12301F]"
                          : "bg-[#E3EBCB] text-[#12301F]"
                      }`}
                    >
                      {product.phaseLabel}
                    </span>

                    <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#3E6B52]">
                      {product.category}
                    </p>
                    <h3 className="mt-1 font-heading text-lg font-bold leading-snug text-[#12301F]">
                      {product.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#3F5446]">
                      {product.description}
                    </p>
                  </div>

                  <dl className="mt-5 space-y-2 border-t border-[#12301F]/10 pt-4 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="text-[#3F5446]">Harga Referensi</dt>
                      <dd className="font-bold tabular-nums text-[#12301F]">
                        {product.pricePerKg} / kg
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-[#3F5446]">Kemasan Standar</dt>
                      <dd className="font-bold tabular-nums text-[#12301F]">
                        {product.packSizeKg}
                      </dd>
                    </div>
                  </dl>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
