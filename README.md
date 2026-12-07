# PT SERAYA JANGKOS — SIM Produksi & Bisnis

Aplikasi web fullstack Sistem Informasi Manajemen (SIM) Produksi & Bisnis end-to-end untuk **PT SERAYA JANGKOS** (pengolahan limbah tandan kosong kelapa sawit / jangkos menjadi produk bernilai ekonomi berbasis ekonomi sirkular), dibangun dengan **Next.js 15 App Router**, **TypeScript**, **Tailwind CSS v4**, **Prisma 6**, dan **Cloud PostgreSQL** (Neon / Supabase).

---

## Fitur Utama
- **Portal Korporat Publik (`/`):** Profil perusahaan bergaya editorial, rantai nilai keberlanjutan, katalog 4 produk jangkos dengan filter fase, serta form login terintegrasi (lengkap dengan *one-click demo fill* untuk 6 role internal & 1 role `SUPPLIER`).
- **Autentikasi & RBAC:** Stateless HTTP-only Cookie JWT (`jose`) + `bcryptjs`, proteksi route di Edge `middleware.ts` serta server-side `src/lib/dal.ts`.
- **Portal DO Pemasok (`/supplier`) & Jadwal DO (`/dashboard/delivery-orders`):** Pengajuan DO, reschedule, persetujuan & penjadwalan slot kedatangan.
- **Timbangan Otomatis (`POST /api/weighbridge/ingest` & `/dashboard/weighbridge`):** Dual-auth (`X-Device-Secret` + sesi operator internal), idempoten berdasarkan `ticket_number`, otomatis mengisi `RawMaterialInputs` dan menambah stok `RAW_JANGKOS` tanpa input berat manual admin.
- **Produksi IPO & Gudang (`/dashboard/production`, `/dashboard/inventory`):** Perhitungan susut kadar air, rendemen, HPP otomatis, gerbang checklist QC, serta buku besar mutasi stok.
- **Penjualan B2B/B2C, Biaya Operasional & Dashboard Eksekutif (`/dashboard/sales`, `/dashboard`):** Pesanan terhubung ke stok gudang, pencatatan biaya (termasuk K3/APD & insentif KPI), dan grafik Recharts.

---

## Panduan Deploy (GitHub → Vercel Free Tier + Neon/Supabase PostgreSQL)

### 1. Buat Database PostgreSQL Gratis (Neon atau Supabase)
- **Opsi A — Neon (Direkomendasikan):**
  1. Buat project baru di [neon.tech](https://neon.tech).
  2. Salin connection string **Pooled** (`-pooler`) untuk `DATABASE_URL` dan **Direct** (non-pooler) untuk `DIRECT_URL`.
- **Opsi B — Supabase:**
  1. Buat project baru di [supabase.com](https://supabase.com).
  2. Gunakan Transaction Pooler (port `6543` dengan `?pgbouncer=true`) untuk `DATABASE_URL`, dan Session/Direct connection (port `5432`) untuk `DIRECT_URL`.

### 2. Konfigurasi Environment Variables
Salin `.env.example` menjadi `.env` (untuk lokal) dan isi variabel yang sama di **Vercel Project Settings → Environment Variables**:

```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
JWT_SECRET="ganti-dengan-random-string-minimal-32-karakter"
WEIGHBRIDGE_DEVICE_SECRET="ganti-dengan-device-secret-timbangan"
```

### 3. Migrasi Database & Seed Data Awal
Jalankan perintah berikut dari terminal lokal (pastikan `.env` sudah terisi):

```bash
npm install
npx prisma migrate deploy
npx prisma db seed
```

Akun demo yang dibuat oleh `prisma/seed.ts` (password default: `Seraya2026!`):
- `direktur@serayajangkos.co.id` (`DIREKTUR`)
- `kepala.produksi@serayajangkos.co.id` (`KEPALA_PRODUKSI`)
- `produksi@serayajangkos.co.id` (`PETUGAS_PRODUKSI`)
- `gudang@serayajangkos.co.id` (`PETUGAS_GUDANG`)
- `pemasaran@serayajangkos.co.id` (`PEMASARAN`)
- `keuangan@serayajangkos.co.id` (`ADMIN_KEUANGAN`)
- `supplier@mitrajangkos.co.id` (`SUPPLIER`)

### 4. Deploy ke Vercel
1. Push repositori ini ke GitHub.
2. Import repositori di [vercel.com](https://vercel.com) (Framework Preset: **Next.js**).
3. Tambahkan 4 Environment Variables di atas.
4. Klik **Deploy** (`postinstall: prisma generate` akan berjalan otomatis saat build).
