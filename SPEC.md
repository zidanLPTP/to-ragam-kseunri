# SPEC.md — Spesifikasi Produk & Teknis TryOut PKSE UNRI

## 1. Tujuan & Ruang Lingkup
Membangun aplikasi web **TryOut PKSE UNRI** (Simulasi TO 1) berisi **170 soal pilihan ganda (A–E)** dalam **7 subtes** dengan pengalaman mirip UTBK-SNBT asli serta rapor skor dan pembahasan lengkap ala Sainsin. Aplikasi berjalan pada arsitektur nol biaya (Vercel Free Tier + Supabase Free Tier + Google Apps Script).

## 2. Susunan 7 Subtes & Alokasi Waktu (Simulasi TO 1)
| Urutan | Kode | Nama Subtes | Jumlah Soal | Durasi (Menit) | File Soal Publik | File Soal Privat |
| :---: | :---: | :--- | :---: | :---: | :--- | :--- |
| 1 | `PU` | Penalaran Umum | 30 | 30 | `subtes-1-pu-publik.json` | `subtes-1-pu-lengkap.json` |
| 2 | `PPU` | Pengetahuan dan Pemahaman Umum | 20 | 20 | `subtes-2-ppu-publik.json` | `subtes-2-ppu-lengkap.json` |
| 3 | `PBM` | Pemahaman Bacaan dan Menulis | 30 | 25 | `subtes-3-pbm-publik.json` | `subtes-3-pbm-lengkap.json` |
| 4 | `PK` | Pengetahuan Kuantitatif | 20 | 20 | `subtes-4-pk-publik.json` | `subtes-4-pk-lengkap.json` |
| 5 | `LBI` | Literasi dalam Bahasa Indonesia | 30 | 43 | `subtes-5-lbi-publik.json` | `subtes-5-lbi-lengkap.json` |
| 6 | `LBE` | Literasi dalam Bahasa Inggris | 20 | 20 | `subtes-6-lbe-publik.json` | `subtes-6-lbe-lengkap.json` |
| 7 | `PM` | Penalaran Matematika | 20 | 43 | `subtes-7-pm-publik.json` | `subtes-7-pm-lengkap.json` |

## 3. Spesifikasi Fungsional
### 3.1. Halaman Beranda & Akses Peserta
- Menampilkan informasi TryOut PKSE UNRI, daftar 7 subtes, dan tombol CTA **"Kerjakan Try Out"**.
- Modal/Form registrasi meminta:
  1. `nama_lengkap` (wajib, min. 3 karakter)
  2. `asal_sma` (wajib, min. 3 karakter)
  3. `kode_akses` (wajib, divalidasi di API `/api/mulai-ujian` harus bernilai `"to-ragam"`).
- Jika peserta dengan `nama_lengkap` dan `asal_sma` yang sama sudah memiliki sesi dengan `status_ujian !== 'selesai'`, sistem memulihkan sesi tersebut secara otomatis.

### 3.2. Ruang Ujian & Penguncian Subtes
- Subtes dikerjakan berurutan dari urutan `1` sampai `7`.
- Data soal dimuat per subtes dari `src/data/publik/subtes-<urutan>-<kode>-publik.json` sehingga ringan di HP Android.
- **Penguncian Subtes:** Setelah subtes diselesaikan atau waktunya habis, status subtes dikunci (`'selesai'`) dan peserta tidak dapat kembali ke subtes tersebut.
- **Jeda Istirahat Tanpa Batas:** Setiap pergantian subtes (1→2 hingga 6→7), peserta masuk ke layar jeda istirahat (*timer* berhenti). Peserta bebas minum/makan sebelum menekan tombol **"Mulai Subtes Berikutnya"**.

### 3.3. Deteksi Pindah Tab (Peringatan Tanpa Batas)
- Menggunakan listener `document.addEventListener('visibilitychange', ...)` saat status ujian `'berlangsung'`.
- Ketika tab disembunyikan/berpindah aplikasi di Android atau Laptop:
  - Menampilkan modal peringatan ringan agar siswa tetap fokus.
  - Menambah penghitung `jumlah_keluar_tab` (+1) dan menyimpannya ke state/database.
  - **Tidak ada batas maksimal** dan **tidak ada auto-submit/diskualifikasi** akibat pindah tab.

### 3.4. Ketahanan Koneksi & Auto-Save (Android & Laptop)
- Setiap perubahan jawaban (`jawaban_peserta[id_soal]`) dan tanda ragu-ragu (`ragu_ragu[id_soal]`) langsung ditulis ke `localStorage` dan disinkronkan ke Supabase (`POST /api/simpan-progres`) dengan debounce 3 detik.
- Timer subtes dihitung berdasarkan selisih waktu nyata terhadap `waktu_mulai_subtes` dari server, sehingga *refresh* browser atau putus sinyal tidak mengulang subtes dan menjaga sisa waktu tetap akurat.

### 3.5. Rumus Penilaian Skala UTBK (200–1000)
Perhitungan dilakukan di server (`/api/selesaikan-ujian`) menggunakan field `bobot_kesulitan` (`1.0`, `1.25`, `1.5`) dari JSON privat:
- Untuk setiap subtes $s$:
  - $B_{	ext{maks}} = \sum_{i \in s} 	ext{bobot}_i$
  - $B_{	ext{peserta}} = \sum_{i \in s, 	ext{benar}} 	ext{bobot}_i$
  - $	ext{Skor}_s = 	ext{round}\left(200 + 800 	imes rac{B_{	ext{peserta}}}{B_{	ext{maks}}}, 2ight)$
- $	ext{Skor Akhir UTBK} = 	ext{round}\left(rac{1}{7}\sum_{s=1}^{7} 	ext{Skor}_s, 2ight)$

### 3.6. Halaman Hasil, Pembahasan Ala Sainsin, & Google Sheets
- Setelah Subtes 7 (`PM`) diselesaikan:
  1. Server menghitung skor, menyimpan ke tabel `hasil_ujian` Supabase, dan mengirim HTTP `POST` ke URL `GOOGLE_APPS_SCRIPT_URL` (dari `.env.local`).
  2. Pengguna diarahkan ke `/hasil/[sesiId]` untuk melihat Skor Akhir UTBK, grafik dan rincian 7 subtes, serta tombol **"Lihat Pembahasan Lengkap"**.
  3. Halaman `/hasil/[sesiId]/pembahasan` memuat kunci jawaban, pilihan peserta, dan pembahasan lengkap dari `src/data/privat/` (hanya dapat diakses jika `status_ujian === 'selesai'`).

## 4. Skema Database Supabase (SQL)
```sql
create table peserta (
  id uuid primary key default gen_random_uuid(),
  nama_lengkap text not null,
  asal_sma text not null,
  kode_akses text not null,
  dibuat_pada timestamptz default now()
);

create table sesi_ujian (
  id uuid primary key default gen_random_uuid(),
  peserta_id uuid references peserta(id) on delete cascade,
  paket_id text not null default 'to-1',
  subtes_aktif int not null default 1,
  status_subtes jsonb not null default '{"1":"aktif","2":"terkunci","3":"terkunci","4":"terkunci","5":"terkunci","6":"terkunci","7":"terkunci"}'::jsonb,
  jawaban_peserta jsonb not null default '{}'::jsonb,
  ragu_ragu jsonb not null default '{}'::jsonb,
  waktu_mulai_subtes timestamptz,
  jumlah_keluar_tab int not null default 0,
  status_ujian text not null default 'berlangsung',
  diperbarui_pada timestamptz default now()
);

create table hasil_ujian (
  id uuid primary key default gen_random_uuid(),
  sesi_id uuid unique references sesi_ujian(id) on delete cascade,
  peserta_id uuid references peserta(id) on delete cascade,
  skor_akhir numeric(6,2) not null,
  rincian_skor_subtes jsonb not null,
  jumlah_benar_total int not null,
  status_sinkron_sheets boolean default false,
  selesai_pada timestamptz default now()
);
```

## 5. Kode Google Apps Script (`apps-script/Code.gs`)
```javascript
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Waktu Selesai",
        "Nama Lengkap",
        "Asal SMA",
        "Paket Try Out",
        "Skor Akhir UTBK",
        "Skor PU",
        "Skor PPU",
        "Skor PBM",
        "Skor PK",
        "Skor LBI",
        "Skor LBE",
        "Skor PM",
        "Total Benar (dari 170)",
        "Jumlah Peringatan Pindah Tab"
      ]);
    }

    sheet.appendRow([
      new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }),
      data.nama_lengkap,
      data.asal_sma,
      data.paket_id,
      data.skor_akhir,
      data.rincian_skor.PU,
      data.rincian_skor.PPU,
      data.rincian_skor.PBM,
      data.rincian_skor.PK,
      data.rincian_skor.LBI,
      data.rincian_skor.LBE,
      data.rincian_skor.PM,
      data.jumlah_benar_total,
      data.jumlah_keluar_tab
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: "sukses" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "gagal", pesan: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```
