"use client";

import { useState } from "react";
import { Leaf, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Tentang Kami", href: "#tentang-kami" },
  { label: "Rantai Nilai", href: "#rantai-nilai" },
  { label: "Produk", href: "#produk" },
  { label: "Login", href: "#login" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 h-[72px] bg-white/95 backdrop-blur border-b border-border">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#"
          className="flex items-center gap-2.5 text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F4C3A]/10 text-[#0F4C3A]">
            <Leaf className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-heading text-base font-semibold tracking-tight text-ink sm:text-lg">
            PT SERAYA JANGKOS
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navigasi Utama">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-ink-muted transition-colors hover:text-[#0F4C3A]"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#login"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0F4C3A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#0B3B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]"
          >
            Masuk SIM
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border text-ink md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-b border-border bg-white px-4 pb-4 pt-2 shadow-sm md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navigasi Mobile">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold text-ink-muted hover:bg-surface-muted hover:text-[#0F4C3A]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#login"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-[#0F4C3A] px-4 text-sm font-semibold text-white hover:bg-[#0B3B2D]"
            >
              Masuk SIM
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
