import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PT SERAYA JANGKOS — SIM Produksi & Bisnis",
  description:
    "Sistem Informasi Manajemen Produksi & Bisnis end-to-end PT SERAYA JANGKOS — Pengolahan Limbah Tandan Kosong Kelapa Sawit Berbasis Ekonomi Sirkular.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${inter.variable}`}
    >
      <body className="bg-surface-muted text-ink font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
