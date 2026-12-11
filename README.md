# TryOut PKSE UNRI | Simulasi UTBK-SNBT

Platform simulasi Try Out UTBK-SNBT berbasis web untuk siswa binaan **Ragam PKSE UNRI**. Aplikasi ini menyediakan **170 soal pilihan ganda (A-E)** dalam **7 subtes** dengan sistem penilaian skala UTBK (200-1000), pemilihan subtes bebas, auto-save ganda, serta pembahasan lengkap.

---

## Fitur Utama

- **Registrasi & Pemulihan Sesi Otomatis:** Validasi identitas peserta (`nama_lengkap`, `asal_sma`) dan `kode_akses` di sisi server. Jika koneksi terputus atau browser tertutup, sesi yang belum selesai otomatis dipulihkan.
- **Pemilihan Subtes Bebas:** Peserta dapat memilih subtes mana yang ingin dikerjakan terlebih dahulu. Timer hanya berjalan saat peserta berada di dalam subtes, dengan waktu istirahat bebas antar-subtes.
- **Penguncian Subtes & Timer Akurat:** Subtes yang telah selesai atau habis waktunya otomatis dikunci. Sisa waktu dihitung berdasarkan stempel waktu server sehingga tetap akurat meskipun halaman dimuat ulang.
- **Ketahanan Koneksi (Auto-Save Ganda):** Setiap perubahan jawaban dan tanda ragu-ragu langsung disimpan ke `localStorage` dan disinkronkan ke Supabase secara berkala.
- **Pengawasan Fokus & Anti-Inspect:** Mencatat perpindahan tab (`visibilitychange`) tanpa diskualifikasi otomatis serta membatasi akses klik kanan dan shortcut DevTools selama ujian berlangsung.
- **Penilaian Skala UTBK (200-1000) & Pembahasan 170 Soal:** Perhitungan skor berbasis bobot kesulitan soal dilakukan sepenuhnya di server. Rapor hasil menampilkan skor akhir, grafik perbandingan 7 subtes, dan halaman pembahasan lengkap dengan filter status (*Semua*, *Benar*, *Salah*, *Kosong*).
- **Rekap Otomatis Google Sheets:** Mengirimkan hasil akhir peserta secara otomatis ke Google Spreadsheet melalui Google Apps Script Webhook.

---

## Susunan 7 Subtes (Simulasi TO 1)

| Urutan | Kode | Nama Subtes | Jumlah Soal | Durasi |
| :---: | :---: | :--- | :---: | :---: |
| 1 | `PU` | Penalaran Umum | 30 | 30 menit |
| 2 | `PPU` | Pengetahuan dan Pemahaman Umum | 20 | 20 menit |
| 3 | `PBM` | Pemahaman Bacaan dan Menulis | 30 | 25 menit |
| 4 | `PK` | Pengetahuan Kuantitatif | 20 | 20 menit |
| 5 | `LBI` | Literasi dalam Bahasa Indonesia | 30 | 43 menit |
| 6 | `LBE` | Literasi dalam Bahasa Inggris | 20 | 20 menit |
| 7 | `PM` | Penalaran Matematika | 20 | 43 menit |

---

## Teknologi yang Digunakan

- **Framework:** Next.js (App Router) + TypeScript (Strict Mode)
- **Antarmuka:** Tailwind CSS v4 + shadcn/ui + Lucide Icons
- **Database:** Supabase (PostgreSQL)
- **Rekap Data:** Google Apps Script (Google Sheets Webhook)
- **Hosting:** Vercel

---

## Struktur Direktori Utama

```text
src/
├── app/
│   ├── api/
│   │   ├── mulai-ujian/        # Registrasi peserta & pemulihan sesi
│   │   ├── sesi/[sesiId]/      # Muat sesi & soal publik subtes aktif
│   │   ├── simpan-progres/     # Auto-save jawaban & transisi subtes
│   │   └── selesaikan-ujian/   # Penilaian UTBK server-side & webhook Sheets
│   ├── ujian/[sesiId]/         # Ruang ujian & layar pilih subtes
│   └── hasil/[sesiId]/         # Rapor skor UTBK & pembahasan 170 soal
├── components/
│   ├── beranda/                # Komponen halaman utama & modal registrasi
│   ├── ujian/                  # Ruang ujian, layar pilih subtes, & modal fokus
│   └── hasil/                  # Kartu rapor UTBK & daftar pembahasan
├── data/
│   ├── publik/                 # JSON soal tanpa kunci jawaban (client-safe)
│   └── privat/                 # JSON soal lengkap + kunci & pembahasan (server-only)
└── lib/                        # Klien Supabase, pemuat soal, & kalkulator skor UTBK
apps-script/Code.gs             # Script webhook untuk Google Sheets
supabase/schema.sql             # Skema tabel database PostgreSQL
```

---

## Panduan Instalasi & Konfigurasi Lokal

1. **Instalasi Dependensi:**
   ```bash
   npm install
   ```

2. **Konfigurasi Environment Variables:**
   Salin `.env.example` menjadi `.env.local` dan isi variabel berikut:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=kunci_publik_supabase
   SUPABASE_SERVICE_ROLE_KEY=kunci_rahasia_server_supabase
   GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/xxxx/exec
   KODE_AKSES_TRYOUT=to-ragam
   ```

3. **Migrasi Database Supabase:**
   Jalankan seluruh query di `supabase/schema.sql` pada menu **SQL Editor** di dashboard Supabase.

4. **Jalankan Server Pengembangan:**
   ```bash
   npm run dev
   ```

5. **Verifikasi Build Produksi:**
   ```bash
   npm run lint
   npm run build
   ```
