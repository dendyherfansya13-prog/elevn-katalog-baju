# ELEVN — Katalog Busana Lokal (UMKM)

Aplikasi web katalog produk UMKM baju berbasis **Next.js (App Router)**, **TypeScript**, dan **Tailwind CSS** dengan database **PostgreSQL terkelola** (Neon / Supabase melalui Vercel Marketplace), dirancang untuk di-deploy ke **Vercel (paket Hobby)**.

---

## Fitur Utama

1. **Katalog Produk UMKM Baju (`/`)**
   - Desain minimalis dan hangat terinspirasi gaya editorial busana lokal.
   - Filter kategori pakaian: `All`, `Tops / Kaos`, `Outerwear / Jaket`, `Pants / Celana`, dan `Accessories`.
   - Formulir **Tambah produk** dengan validasi input dan umpan balik status sukses/gagal yang langsung menyimpan data ke PostgreSQL.
   - Daftar produk diambil langsung dari PostgreSQL secara dinamis (`force-dynamic`) dan tetap bertahan setelah reload maupun deploy ulang.
   - *Auto-seed* aman pada tabel kosong (8 produk awal busana lokal) tanpa meng-hardcode kredensial database.
   - Identitas mahasiswa tampil di footer halaman.

2. **Endpoint & Halaman Kesehatan (`/health` & `/api/health`)**
   - `/api/health` mengembalikan JSON status aplikasi dan hasil pengecekan koneksi PostgreSQL (`SELECT NOW()` + jumlah produk + latensi).
   - `/health` menampilkan halaman diagnostik HTTP `200` yang rapi dan siap di-screenshot untuk laporan tugas.

3. **Keamanan Konfigurasi**
   - Kredensial database hanya dibaca dari environment variable (`DATABASE_URL` atau `POSTGRES_URL`).
   - File `.env` dan `.env.local` diabaikan oleh `.gitignore`.
   - File `.env.example` disertakan sebagai template aman tanpa kredensial asli.

---

## Sebelum Deploy: Isi Identitas Mahasiswa

Ubah nama dan NIM Anda di `src/lib/site-config.ts` (atau melalui Environment Variables di Vercel):

- `NEXT_PUBLIC_STUDENT_NAME` = Nama Lengkap Anda
- `NEXT_PUBLIC_STUDENT_NIM` = NIM Anda

---

## Daftar Environment Variables

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | Ya | Connection string PostgreSQL dari Neon / Supabase / Vercel Marketplace (atau gunakan `POSTGRES_URL` yang disediakan integrasi Vercel). |
| `NEXT_PUBLIC_STUDENT_NAME` | Opsional | Nama mahasiswa yang tampil di footer (default membaca `src/lib/site-config.ts`). |
| `NEXT_PUBLIC_STUDENT_NIM` | Opsional | NIM mahasiswa yang tampil di footer (default membaca `src/lib/site-config.ts`). |

---

## Cara Menjalankan Secara Lokal

1. Salin file template environment:
   ```bash
   cp .env.example .env.local
   ```
2. Isi `DATABASE_URL` di `.env.local` dengan connection string PostgreSQL lokal atau database Neon/Supabase Anda.
3. Install dependensi dan jalankan server pengembangan:
   ```bash
   npm install
   npm run dev
   ```
4. Buka `http://localhost:3000` untuk katalog dan `http://localhost:3000/health` untuk pengecekan kesehatan database.

---

## Cara Menghubungkan Database Postgres dari Vercel Marketplace (Neon / Supabase)

1. Push proyek ini ke repository **GitHub** (pastikan `.env.local` tidak ikut terunggah).
2. Login ke dashboard **Vercel**, klik **Add New... → Project**, lalu impor repository GitHub Anda dan lakukan deployment pertama.
3. Di dashboard proyek Vercel, buka tab **Storage** (atau **Integrations → Browse Marketplace**).
4. Pilih penyedia PostgreSQL terkelola yang disarankan:
   - **Neon** (Serverless Postgres — direkomendasikan karena cepat terintegrasi dengan Vercel Preview & Production), atau
   - **Supabase** (Postgres Integration).
5. Hubungkan database ke proyek Vercel Anda. Vercel Marketplace akan otomatis menambahkan environment variable `DATABASE_URL` (dan/atau `POSTGRES_URL`) ke tab **Settings → Environment Variables** untuk environment *Production* dan *Preview*.
6. Buka tab **Deployments** lalu klik **Redeploy** pada deployment terbaru agar aplikasi membaca environment variable database yang baru terhubung.
7. Verifikasi halaman utama (`/`) dan endpoint kesehatan (`/health` serta `/api/health`).

---

## Panduan Alur Deployment & Preview Deployment (Sesuai Rubrik Tugas)

1. **Produksi Otomatis (`main`)**:
   - Pastikan proyek Vercel terhubung ke repository GitHub. Setiap `git push` ke branch `main` akan memicu deployment produksi otomatis ke domain `*.vercel.app`.
2. **Preview Deployment (Branch Terpisah)**:
   - Buat branch baru untuk perubahan fitur/tampilan (misal ubah subjudul atau tambah detail identitas):
     ```bash
     git checkout -b feat/update-katalog
     ```
   - Lakukan commit lalu push ke GitHub:
     ```bash
     git push -u origin feat/update-katalog
     ```
   - Vercel otomatis membuat URL **Preview Deployment** terpisah. Buka dan screenshot URL preview tersebut.
3. **Merge ke `main`**:
   - Buat Pull Request di GitHub (atau merge secara lokal), gabungkan ke `main`, lalu pastikan perubahan tampil di URL produksi `*.vercel.app`.
