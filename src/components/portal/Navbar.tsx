"use client";

import { useState } from "react";
import { Leaf, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Tentang Kami", href: "#tentang-kami" },
  { label: "Alur Produksi", href: "#rantai-nilai" },
  { label: "Produk", href: "#produk" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 h-[76px] border-b border-[#12301F]/10 bg-[#F5F0E4]/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1232px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#"
          className="flex items-center gap-3 rounded-full text-[#12301F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12301F]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#12301F] text-[#F2A33A]">
            <Leaf className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-heading text-lg font-extrabold tracking-tight text-[#12301F]">
            PT SERAYA JANGKOS
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navigasi Utama">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-[#3F5446] transition-colors hover:text-[#12301F]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#12301F]/20 text-[#12301F] md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-b border-[#12301F]/10 bg-[#F5F0E4] px-4 pb-4 pt-2 shadow-sm md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navigasi Mobile">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-semibold text-[#3F5446] hover:bg-[#E3EBCB] hover:text-[#12301F]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
