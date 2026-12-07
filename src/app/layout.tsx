import type { Metadata } from "next";
import { Space_Grotesk, DM_Sans } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-body",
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
      className={`${spaceGrotesk.variable} ${dmSans.variable}`}
    >
      <body className="bg-surface-muted text-ink font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
