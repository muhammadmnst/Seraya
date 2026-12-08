"use client";

import { useState } from "react";
import { Flame, Layers, Leaf, Package, Sprout } from "lucide-react";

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
  yieldEstimate: string;
  image: string;
  icon: typeof Leaf;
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
    yieldEstimate: "45%",
    image: "/images/products/kompos-organik.jpg",
    icon: Sprout,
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
    yieldEstimate: "62%",
    image: "/images/products/mulsa-tanaman.jpg",
    icon: Layers,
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
    yieldEstimate: "40%",
    image: "/images/products/media-tanam.jpg",
    icon: Leaf,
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
    yieldEstimate: "32%",
    image: "/images/products/briket-biomassa.jpg",
    icon: Flame,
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
    <section id="produk" className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#52796F]">
              Katalog Produk
            </p>
            <h2 className="mt-1 font-heading text-2xl font-semibold leading-[1.2] text-ink">
              Produk Olahan Jangkos PT SERAYA JANGKOS
            </h2>
            <p className="mt-2 max-w-prose text-base text-ink-muted">
              Solusi agribisnis dan energi terbarukan dengan spesifikasi terukur untuk kebutuhan
              perkebunan B2B maupun ekspansi pasar.
            </p>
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
                  className={`inline-flex min-h-[44px] items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C3A] ${
                    isActive
                      ? tab.key === "FASE_2"
                        ? "bg-[#B45309] text-white"
                        : "bg-[#0F4C3A] text-white"
                      : "border border-border bg-surface-muted text-ink-muted hover:bg-white hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border bg-surface-muted p-10 text-center">
            <Package className="mx-auto h-10 w-10 text-ink-muted" aria-hidden="true" />
            <h3 className="mt-4 font-heading text-lg font-semibold text-ink">
              Produk tidak ditemukan pada kategori ini
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
              Pilih filter &ldquo;Semua Produk&rdquo; untuk melihat seluruh katalog produk olahan
              jangkos PT SERAYA JANGKOS.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter("ALL")}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0F4C3A] px-5 text-sm font-semibold text-white hover:bg-[#0B3B2D]"
            >
              Tampilkan Semua Produk
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const Icon = product.icon;
              const isPhase2 = product.phase === "FASE_2";

              return (
                <article
                  key={product.id}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <div>
                    <div className="mb-4 overflow-hidden rounded-xl border border-border/70 bg-surface-muted">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                          isPhase2
                            ? "bg-[#B45309] text-white"
                            : "bg-[#0F4C3A]/10 text-[#0F4C3A]"
                        }`}
                      >
                        {product.phaseLabel}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-muted text-[#0F4C3A]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>

                    <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#52796F]">
                      {product.category}
                    </p>
                    <h3 className="mt-1 font-heading text-lg font-semibold leading-snug text-ink">
                      {product.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {product.description}
                    </p>
                  </div>

                  <dl className="mt-6 space-y-2 border-t border-border pt-4 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-muted">Harga Referensi</dt>
                      <dd className="font-semibold tabular-nums text-ink">
                        {product.pricePerKg} / kg
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-muted">Kemasan Standar</dt>
                      <dd className="font-semibold tabular-nums text-ink">
                        {product.packSizeKg}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-ink-muted">Estimasi Rendemen</dt>
                      <dd className="font-semibold tabular-nums text-[#0F4C3A]">
                        {product.yieldEstimate}
                      </dd>
                    </div>
                  </dl>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
