# PT SERAYA JANGKOS — SIM Produksi & Bisnis

## What This Is

Aplikasi web fullstack Sistem Informasi Manajemen (SIM) Produksi & Bisnis end-to-end untuk **PT SERAYA JANGKOS**, perusahaan pengolah limbah tandan kosong kelapa sawit (jangkos) menjadi produk bernilai ekonomi dan ramah lingkungan berbasis ekonomi sirkular. Aplikasi ini menggabungkan portal korporat publik (profil perusahaan, rantai nilai, katalog produk, dan login) dengan workspace operasional internal terproteksi RBAC yang siap di-deploy dalam satu repositori GitHub ke Vercel (Free Tier) dan PostgreSQL cloud (Supabase/Neon Free Tier).

## Core Value

Ketertelusuran dan akurasi alur bahan baku ke produk jadi secara end-to-end — mulai dari pengajuan DO Supplier, penangkapan hasil timbang otomatis (*weighbridge*) tanpa input berat manual admin, proses produksi dengan perhitungan susut/rendemen/HPP otomatis, hingga penjualan B2B/B2C dan pencatatan biaya operasional dalam satu sistem yang konsisten.

## Business Context

- **Customer**: Mitra pemasok jangkos (PKS Swasta, PKS BUMN, Kebun Plasma, Pengepul) sebagai pengguna portal DO, tim internal PT SERAYA JANGKOS (6 role operasional/manajerial), serta pembeli B2B (perkebunan, nursery, kontraktor lanskap, industri energi) dan B2C (toko saprotan, reseller, retail).
- **Revenue model**: Penjualan produk olahan jangkos (Kompos Organik Jangkos, Mulsa Tanaman, Media Tanam pada Fase 1 B2B, serta Briket Biomassa pada Fase 2 Ekspansi) dengan skema pembayaran COD, NET 14, dan NET 30.
- **Success metric**: Seluruh penerimaan bahan baku tercatat otomatis melalui log timbangan (`WeighbridgeLogs` → `RawMaterialInputs`), konversi produksi (susut kadar air, rendemen, HPP/unit, QC) dan stok gudang (`InventoryMovements`) sinkron real-time, serta aplikasi ter-build dan ter-deploy bersih di Vercel + Cloud PostgreSQL.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Arsitektur fullstack Next.js (App Router, TypeScript, Tailwind CSS, Lucide Icons, Recharts) dengan Route Handlers (`app/api/...`), Server Actions, dan validasi Zod yang siap deploy ke Vercel (Free Tier)
- [ ] Database relasional Cloud PostgreSQL (kompatibel Supabase/Neon via `DATABASE_URL` dan `DIRECT_URL`) menggunakan Prisma ORM (`schema.prisma`, migrasi, `postinstall` generate, `.env.example`, dan `prisma/seed.ts`)
- [ ] Autentikasi stateless HTTP-only Cookie JWT (`jose`/`jsonwebtoken` + `bcryptjs`) yang kompatibel dengan Vercel Edge/Serverless `middleware.ts` dan RBAC untuk 7 role (`DIREKTUR`, `KEPALA_PRODUKSI`, `PETUGAS_PRODUKSI`, `PETUGAS_GUDANG`, `PEMASARAN`, `ADMIN_KEUANGAN`, `SUPPLIER`)
- [ ] Halaman awal publik bergaya korporat agribisnis ala Wilmar International (Sticky Navbar Putih, Hero Banner penuh, Pengenalan Perusahaan & Rantai Nilai 2 kolom dengan 4 tujuan usaha & pemberdayaan lokal, Katalog Produk dengan filter fase/kategori, dan Form Login terintegrasi lengkap dengan one-click demo fill)
- [ ] Portal DO Supplier (pengajuan DO baru, pantau status, ajukan reschedule, lihat hasil timbang aktual) dan Jadwal Pengantaran internal (persetujuan/slot kedatangan)
- [ ] Endpoint `POST /api/weighbridge/ingest` (mendukung autentikasi *API Key/Device Secret* perangkat timbangan sekaligus sesi login internal untuk simulator timbangan web) yang menghitung `net_weight_kg` dan otomatis mengisi `RawMaterialInputs` + stok bahan baku tanpa input berat manual admin
- [ ] Master Data Mitra (`Suppliers` dan `Customers`) lengkap dengan kuota bulanan, harga/kg, tarif angkut, jarak km, segmen B2B/B2C, termin pembayaran, dan riwayat transaksi
- [ ] Dashboard Eksekutif & Modul Produksi (IPO): KPI real-time, grafik Input vs Output, manajemen `ProductionBatches` dengan perhitungan `shrinkage_pct`, `yield_pct`, HPP otomatis per unit, dan checklist QC (`qc_moisture_ok`, `qc_particle_ok`)
- [ ] Modul Inventori & Gudang (`InventoryMovements` otomatis), Penjualan B2B/B2C (`Orders` terhubung ke `Customers` & `Products`), serta Pencatatan Biaya Operasional (`OperationalExpenses` termasuk kategori K3/APD dan insentif KPI)
- [ ] Seed data awal lengkap dalam Rupiah (Rp) dan kg (6 akun role internal + akun demo Supplier, contoh Suppliers, Customers, DO, WeighbridgeLogs, 4 produk jangkos, batch produksi, pesanan, dan biaya operasional) serta panduan deploy di `README.md`

### Out of Scope

- **Pengelolaan pendiri & pembagian saham** (`share_percentage` / daftar 6 pendiri Yeni, Ari, Erika, Erwin, Sultan, Ray / tata kelola saham PT) — dihapus secara eksplisit sesuai keputusan pemilik proyek
- **Database SQLite lokal** — dikecualikan agar data persisten di environment serverless Vercel
- **Integrasi hardware timbangan serial/RS-232 lokal langsung dari browser** — digantikan oleh endpoint HTTP `POST /api/weighbridge/ingest` yang dapat dipanggil perangkat/bridge maupun simulator internal
- **Payment gateway pihak ketiga otomatis** — pembayaran B2B/B2C dilacak melalui status pembayaran (`payment_status`) dan termin (`COD`, `NET_14`, `NET_30`)

## Context

- **Identitas & Arahan Desain (Ala Wilmar International — Konsisten di Seluruh Web):**
  - Gaya korporat terstruktur, luas, berwibawa, dan editorial; kartu `rounded-md`/`rounded-lg` dengan border `#E2E8F0` tanpa bayangan berlebihan; pemisahan blok yang jelas antara profil usaha, rantai nilai, katalog produk, dan workspace sistem.
  - Tipografi: `Plus Jakarta Sans` untuk heading korporat, `Inter` untuk paragraf/label/tabel dengan `font-variant-numeric: tabular-nums` pada seluruh angka timbangan, persentase susut, HPP, dan nominal Rupiah.
  - Palet warna: Primary `#0F4C3A` (hijau hutan/kebun gelap), Secondary `#52796F` (hijau sage/teal lembut), Accent `#B45309` (amber hangat khusus penanda fase/status tertentu), Netral `#FFFFFF` & `#F8FAFC`, Teks utama `#0F172A`, Teks sekunder `#475569`.
  - Konten editorial (4 tujuan usaha, alur rantai nilai, slogan *"Jangkos Bernilai, Lingkungan Lestari, Masa Depan Berseri bersama SERAYA"*, serta visual/ilustrasi korporat lokal berbasis SVG/asset bersih tanpa URL eksternal yang rentan putus) disusun langsung selaras tema ekonomi sirkular kelapa sawit.
- **Skill Desain Aktif:** `ui-ux-pro-max` telah terpasang di `.agents/skills/ui-ux-pro-max` untuk dipadukan dengan `/gsd-ui-phase` dan `/gsd-ui-review` pada fase frontend.

## Constraints

- **Tech Stack**: Next.js 14/15 (App Router), TypeScript, Tailwind CSS, Lucide Icons, Recharts, Prisma ORM, PostgreSQL (Supabase/Neon dengan `DATABASE_URL` & `DIRECT_URL`), Zod, Cookie JWT (`jose`/`jsonwebtoken`) + `bcryptjs`.
- **Deployment Target**: Satu repositori GitHub yang langsung siap build dan deploy di Vercel Free Tier (`postinstall: prisma generate`, `.env.example` jelas, tanpa ketergantungan filesystem persisten lokal).
- **Data Integrity**: Berat bahan baku pada `RawMaterialInputs` harus bersumber otomatis dari `WeighbridgeLogs`, bukan input manual admin.
- **Language**: Seluruh UI, label, dan seed data bisnis menggunakan Bahasa Indonesia dengan format Rupiah (Rp) dan satuan kilogram (`kg`).

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Menghapus entitas pendiri & pembagian saham (`share_percentage`) | Dihilangkan atas permintaan eksplisit pemilik proyek agar fokus pada operasional bisnis, produksi, dan 7 role RBAC | — Pending |
| `POST /api/weighbridge/ingest` mendukung API Key/Device Secret dan sesi login internal | Memungkinkan integrasi perangkat/bridge timbangan eksternal sekaligus pengujian langsung lewat simulator internal di aplikasi web | — Pending |
| Konten 4 tujuan usaha & visual hero korporat disusun langsung secara lokal (SVG/aset tersemat) | Menjamin narasi ekonomi sirkular jangkos konsisten dengan gaya Wilmar International tanpa ketergantungan link gambar eksternal | — Pending |
| Menggunakan PostgreSQL Cloud (`DATABASE_URL` + `DIRECT_URL`) + HTTP-only Cookie JWT | Memastikan kompatibilitas penuh dengan arsitektur serverless & Edge Middleware Vercel | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-07 after initialization*
