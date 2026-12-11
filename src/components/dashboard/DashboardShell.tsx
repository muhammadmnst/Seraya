"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Truck,
  Scale,
  Factory,
  Warehouse,
  Receipt,
  FileBarChart2,
  ShieldCheck,
  Menu,
  X,
  Leaf,
} from "lucide-react";
import { LogoutButton } from "@/components/logout-button";

const ROLE_LABELS: Record<string, string> = {
  DIREKTUR: "Administrator",
  KEPALA_PRODUKSI: "Kepala Produksi",
  PETUGAS_PRODUKSI: "Petugas Produksi",
  PETUGAS_GUDANG: "Petugas Gudang",
  PEMASARAN: "Tim Pemasaran",
  ADMIN_KEUANGAN: "Admin Keuangan",
};

const NAV_ITEMS = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/dashboard/master-data", label: "Master Data", icon: Users },
  { href: "/dashboard/delivery-orders", label: "Delivery Order (DO)", icon: Truck },
  { href: "/dashboard/weighbridge", label: "Timbangan", icon: Scale },
  { href: "/dashboard/production", label: "Produksi & QC", icon: Factory },
  { href: "/dashboard/inventory", label: "Inventori Gudang", icon: Warehouse },
  { href: "/dashboard/sales", label: "Penjualan & Biaya", icon: Receipt },
  { href: "/dashboard/reports", label: "Laporan", icon: FileBarChart2 },
  { href: "/dashboard/settings", label: "Pengaturan Akun", icon: ShieldCheck },
];

export function DashboardShell({
  user,
  children,
}: {
  user: { name: string; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#12301F] text-[#F5F0E4]">
      <div>
        <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C4630] text-[#F2A33A]">
            <Leaf className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <p className="font-[family-name:var(--font-jakarta)] text-xs font-semibold tracking-wider text-white/80">
              PT SERAYA JANGKOS
            </p>
            <p className="text-[11px] text-white/60">SIM Produksi & Bisnis</p>
          </div>
        </div>

        <nav className="space-y-1 px-3 py-4">
          {NAV_ITEMS.filter(
            (item) => item.href !== "/dashboard/settings" || user.role === "DIREKTUR"
          ).map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#F2A33A] text-[#12301F]"
                    : "text-[#CFE0C4] hover:bg-[#1C4630] hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/15 p-4">
        <p className="text-xs font-medium text-white/90 truncate">{user.name}</p>
        <p className="mt-0.5 text-[11px] text-white/65">
          {ROLE_LABELS[user.role] ?? user.role}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F0E4] text-[#12301F]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 w-64 max-w-[80vw]">{navContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] lg:hidden"
              aria-label="Buka menu navigasi"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <p className="font-[family-name:var(--font-jakarta)] text-sm font-semibold text-[#0F172A] sm:text-base">
              PT SERAYA JANGKOS — SIM Produksi & Bisnis
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-[#0F172A]">{user.name}</p>
              <span className="inline-block rounded bg-[#0F4C3A]/10 px-2 py-0.5 text-[11px] font-medium text-[#0F4C3A]">
                {ROLE_LABELS[user.role] ?? user.role}
              </span>
            </div>
            <LogoutButton />
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
