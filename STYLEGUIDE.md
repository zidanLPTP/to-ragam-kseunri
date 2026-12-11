# STYLEGUIDE.md — Panduan Desain & Stylesheet TryOut PKSE UNRI

## 1. Filosofi Visual
- **Inspirasi Tata Letak:** Bersih, terstruktur, dan akademis seperti **Sainsin** (`sainsin.com`), dengan ruang kosong (*whitespace*) yang lega agar nyaman digunakan membaca wacana panjang UTBK.
- **Palet Warna:** Dominasi putih bersih dan hijau sage/emerald lembut (*soft light-green*) yang sejuk di mata, tanpa gradien mencolok atau dekorasi berlebihan (*anti-slop*).
- **Mobile-First Android & Desktop:** Area sentuh minimal `44x44px` pada seluruh opsi jawaban dan tombol navigasi untuk pengguna HP Android.

## 2. Token Warna (`Design Tokens`)
| Peran Token | Nama Variabel CSS | Kode Hex | Penggunaan |
| :--- | :--- | :--- | :--- |
| Latar Utama | `--warna-latar-utama` | `#F6FAF7` | Latar belakang kanvas halaman |
| Permukaan Kartu | `--warna-permukaan` | `#FFFFFF` | Kartu soal, modal, navbar, panel navigasi |
| Permukaan Lembut | `--warna-permukaan-lembut` | `#EBF4EE` | Hover opsi, header tabel, badge subtes |
| Garis Batas | `--warna-garis-batas` | `#D3E7DA` | Border kartu, pembatas kolom, garis tabel |
| Primer Hijau | `--warna-primer` | `#2E8B57` | Tombol utama, opsi terpilih, indikator aktif |
| Primer Hover | `--warna-primer-hover` | `#236E44` | State hover tombol utama |
| Primer Lembut | `--warna-primer-lembut` | `#E3F3E9` | Latar opsi jawaban yang sedang dipilih |
| Teks Utama | `--warna-teks-utama` | `#14241B` | Judul, teks soal, dan wacana bacaan |
| Teks Sekunder | `--warna-teks-sekunder` | `#4A5D52` | Subjudul, petunjuk soal, keterangan |
| Ragu-Ragu (Latar) | `--warna-ragu-latar` | `#FEF3C7` | Tombol & kotak nomor soal ditandai ragu |
| Ragu-Ragu (Teks) | `--warna-ragu-teks` | `#B45309` | Teks & ikon indikator ragu-ragu |
| Bahaya / Salah | `--warna-bahaya-latar` | `#FEE2E2` | Peringatan pindah tab & jawaban salah di pembahasan |
| Bahaya (Teks) | `--warna-bahaya-teks` | `#B91C1C` | Teks peringatan & penanda jawaban salah |

## 3. Tipografi
- **Font Antarmuka & Judul:** `Plus Jakarta Sans` (weight 500, 600, 700).
- **Font Wacana & Soal UTBK:** `Inter` ukuran `17px` (`1.0625rem`) dengan `line-height: 1.8` dan `max-width: 72ch` agar keterbacaan teks panjang optimal di laptop maupun layar HP Android.
- **Font Timer & Angka Skor:** `JetBrains Mono` dengan `font-variant-numeric: tabular-nums` agar angka hitung mundur tidak bergeser saat detik berubah.

## 4. Spesifikasi Komponen Kunci
1. **Halaman Beranda (Ala Sainsin):**
   - Navbar sticky putih transparan (`backdrop-blur-md`) berisi logo teks **TryOut PKSE UNRI** di kiri dan tombol **"Kerjakan Try Out"** di kanan.
   - Hero section 2 kolom di desktop (1 kolom di Android): judul tegas, deskripsi simulasi TO 1, tombol CTA hijau utama, dan kartu pratinjau ringkasan 7 subtes (170 soal, 201 menit).
   - Tabel/daftar 7 subtes beserta jumlah soal & durasi masing-masing, serta alur singkat 3 langkah pengerjaan.
2. **Ruang Ujian Responsif:**
   - **Desktop (`>= 1024px`):** Split-screen 70% kiri (area wacana, tabel/grafik, pertanyaan, dan opsi A–E) dan 30% kanan (panel sticky berisi timer subtes, matriks nomor soal 1–30, dan tombol *Selesaikan Subtes*).
   - **Android (`< 1024px`):** Sticky header ringkas (kode subtes + timer + tombol *"Daftar Soal"* yang membuka *Drawer/Sheet* dari bawah) dan sticky footer (tombol *Sebelumnya*, *Ragu-ragu*, dan *Selanjutnya*).
3. **Halaman Rapor & Pembahasan (Ala Sainsin):**
   - Kartu Skor Utama menampilkan skor skala UTBK (`200 - 1000`) dengan huruf besar, diikuti rincian 7 kartu subtes (skor subtes, jumlah benar, salah, kosong) dan grafik batang perbandingan skor.
   - Halaman Pembahasan memiliki tab 7 subtes, filter status (*Semua*, *Benar*, *Salah*, *Kosong*), indikator warna pada opsi jawaban (hijau untuk kunci jawaban, merah untuk pilihan siswa yang keliru), serta kotak penjelasan terstruktur.

## 5. Stylesheet Dasar (`src/app/globals.css`)
```css
@import "tailwindcss";

:root {
  --warna-latar-utama: #F6FAF7;
  --warna-permukaan: #FFFFFF;
  --warna-permukaan-lembut: #EBF4EE;
  --warna-garis-batas: #D3E7DA;

  --warna-primer: #2E8B57;
  --warna-primer-hover: #236E44;
  --warna-primer-aktif: #1A5333;
  --warna-primer-lembut: #E3F3E9;

  --warna-teks-utama: #14241B;
  --warna-teks-sekunder: #4A5D52;
  --warna-teks-redup: #83968B;

  --warna-ragu-latar: #FEF3C7;
  --warna-ragu-teks: #B45309;
  --warna-ragu-batas: #F59E0B;
  --warna-bahaya-latar: #FEE2E2;
  --warna-bahaya-teks: #B91C1C;

  --radius-kartu: 1rem;
  --radius-tombol: 0.75rem;
  --bayangan-kartu: 0 4px 20px -2px rgba(20, 36, 27, 0.05);
}

@layer base {
  html {
    font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    background-color: var(--warna-latar-utama);
    color: var(--warna-teks-utama);
    scroll-behavior: smooth;
    -webkit-tap-highlight-color: transparent;
  }

  body {
    min-height: 100dvh;
    background-color: var(--warna-latar-utama);
    line-height: 1.6;
  }
}

.teks-wacana-utbk {
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 1.0625rem;
  line-height: 1.8;
  color: var(--warna-teks-utama);
}

.opsi-jawaban-utbk {
  min-height: 48px;
  border-radius: var(--radius-tombol);
  border: 1.5px solid var(--warna-garis-batas);
  background-color: var(--warna-permukaan);
  transition: all 150ms cubic-bezier(0.2, 0, 0, 1);
}

.opsi-jawaban-utbk:hover {
  border-color: var(--warna-primer);
  background-color: var(--warna-permukaan-lembut);
}

.opsi-jawaban-utbk[data-terpilih="true"] {
  border-color: var(--warna-primer);
  background-color: var(--warna-primer-lembut);
  box-shadow: 0 0 0 1px var(--warna-primer);
}

.tabel-soal-utbk {
  width: 100%;
  border-collapse: collapse;
  margin: 1rem 0;
  font-size: 0.9375rem;
}

.tabel-soal-utbk th,
.tabel-soal-utbk td {
  border: 1px solid var(--warna-garis-batas);
  padding: 0.625rem 0.875rem;
  text-align: left;
}

.tabel-soal-utbk th {
  background-color: var(--warna-permukaan-lembut);
  font-weight: 600;
}
```
