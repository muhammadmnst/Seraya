import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PT SERAYA JANGKOS — Sistem Informasi Manajemen Produksi & Bisnis",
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
      className={`${bricolage.variable} ${inter.variable} scroll-smooth`}
    >
      <body className="bg-[#F5F0E4] text-[#12301F] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
