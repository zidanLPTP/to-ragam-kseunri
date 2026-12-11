"use client";

import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Lock,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { ModalMulaiTryOut } from "./ModalMulaiTryOut";

export interface ItemSubtesPublik {
  urutan: number;
  kode: string;
  nama: string;
  jumlah_soal: number;
  durasi_menit: number;
}

export interface ManifestPaketPublik {
  id_paket: string;
  judul: string;
  deskripsi: string;
  total_soal: number;
  total_durasi_menit: number;
  daftar_subtes: ItemSubtesPublik[];
}

interface KontainerBerandaProps {
  manifest: ManifestPaketPublik;
}

const LANGKAH_PENGERJAAN = [
  {
    nomor: "01",
    judul: "Isi Identitas & Kode Akses",
    deskripsi:
      "Masukkan nama lengkap, asal SMA, dan kode akses resmi. Jika koneksi terputus, sesi otomatis dipulihkan.",
  },
  {
    nomor: "02",
    judul: "Kerjakan Subtes Berurutan",
    deskripsi:
      "Selesaikan 7 subtes sesuai urutan. Tersedia jeda istirahat tanpa batas waktu di setiap pergantian subtes.",
  },
  {
    nomor: "03",
    judul: "Lihat Skor UTBK & Pembahasan",
    deskripsi:
      "Dapatkan skor skala UTBK (200–1000) beserta rincian tiap subtes dan pembahasan lengkap ala Sainsin.",
  },
];

export function KontainerBeranda({ manifest }: KontainerBerandaProps) {
  const [modalTerbuka, setModalTerbuka] = useState(false);

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Navbar Sticky */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.88)",
          borderColor: "var(--warna-garis-batas)",
        }}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: "var(--warna-primer)" }}
            >
              <GraduationCap className="h-5 w-5" />
            </div>
            <span
              className="text-base font-bold tracking-tight sm:text-lg"
              style={{ color: "var(--warna-teks-utama)" }}
            >
              TryOut PKSE UNRI
            </span>
          </div>

          <button
            type="button"
            onClick={() => setModalTerbuka(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white transition-colors hover:opacity-95 sm:px-5"
            style={{ backgroundColor: "var(--warna-primer)" }}
          >
            Kerjakan Try Out
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--warna-primer-lembut)",
                  color: "var(--warna-primer)",
                }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Simulasi UTBK-SNBT Resmi PKSE UNRI
              </span>

              <h1
                className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.15]"
                style={{ color: "var(--warna-teks-utama)" }}
              >
                Uji Kesiapan UTBK-SNBT dengan Simulasi Nyata &amp; Pembahasan
                Lengkap
              </h1>

              <p
                className="mt-4 max-w-2xl text-base leading-relaxed sm:text-lg"
                style={{ color: "var(--warna-teks-sekunder)" }}
              >
                {manifest.deskripsi} Dilengkapi sistem penguncian subtes (
                <em>subtest-locking</em>), jeda istirahat antar-subtes, serta
                penilaian bobot soal skala UTBK 200–1000.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => setModalTerbuka(true)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:opacity-95"
                  style={{ backgroundColor: "var(--warna-primer)" }}
                >
                  Mulai Try Out Sekarang
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#daftar-subtes"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border px-5 py-3 text-sm font-semibold transition-colors"
                  style={{
                    backgroundColor: "var(--warna-permukaan)",
                    borderColor: "var(--warna-garis-batas)",
                    color: "var(--warna-teks-utama)",
                  }}
                >
                  Lihat Rincian 7 Subtes
                </a>
              </div>
            </div>

            {/* Kartu Ringkasan Paket Simulasi TO 1 */}
            <div className="lg:col-span-5">
              <div
                className="rounded-2xl border p-6"
                style={{
                  backgroundColor: "var(--warna-permukaan)",
                  borderColor: "var(--warna-garis-batas)",
                  boxShadow: "var(--bayangan-kartu)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-lg px-2.5 py-1 text-xs font-bold uppercase"
                    style={{
                      backgroundColor: "var(--warna-permukaan-lembut)",
                      color: "var(--warna-primer)",
                    }}
                  >
                    Paket Simulasi TO 1
                  </span>
                  <span
                    className="text-xs font-medium"
                    style={{ color: "var(--warna-teks-sekunder)" }}
                  >
                    Gratis &bull; Akses Terverifikasi
                  </span>
                </div>

                <h2
                  className="mt-3 text-xl font-bold"
                  style={{ color: "var(--warna-teks-utama)" }}
                >
                  {manifest.judul}
                </h2>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div
                    className="rounded-xl border p-3.5"
                    style={{
                      backgroundColor: "var(--warna-latar-utama)",
                      borderColor: "var(--warna-garis-batas)",
                    }}
                  >
                    <div
                      className="flex items-center gap-1.5 text-xs font-medium"
                      style={{ color: "var(--warna-teks-sekunder)" }}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Total Soal
                    </div>
                    <p
                      className="angka-tabular mt-1 text-2xl font-bold"
                      style={{ color: "var(--warna-teks-utama)" }}
                    >
                      {manifest.total_soal}
                    </p>
                  </div>

                  <div
                    className="rounded-xl border p-3.5"
                    style={{
                      backgroundColor: "var(--warna-latar-utama)",
                      borderColor: "var(--warna-garis-batas)",
                    }}
                  >
                    <div
                      className="flex items-center gap-1.5 text-xs font-medium"
                      style={{ color: "var(--warna-teks-sekunder)" }}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Total Durasi
                    </div>
                    <p
                      className="angka-tabular mt-1 text-2xl font-bold"
                      style={{ color: "var(--warna-teks-utama)" }}
                    >
                      {manifest.total_durasi_menit} mnt
                    </p>
                  </div>
                </div>

                <ul
                  className="mt-5 space-y-2.5 text-sm"
                  style={{ color: "var(--warna-teks-sekunder)" }}
                >
                  <li className="flex items-center gap-2">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0"
                      style={{ color: "var(--warna-primer)" }}
                    />
                    7 Subtes berurutan dengan jeda istirahat bebas
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0"
                      style={{ color: "var(--warna-primer)" }}
                    />
                    Auto-save jawaban &amp; pemulihan sesi otomatis
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0"
                      style={{ color: "var(--warna-primer)" }}
                    />
                    Rapor skor UTBK &amp; pembahasan lengkap
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Daftar 7 Subtes */}
        <section
          id="daftar-subtes"
          className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12"
        >
          <div className="mb-6">
            <h2
              className="text-2xl font-bold tracking-tight"
              style={{ color: "var(--warna-teks-utama)" }}
            >
              Susunan 7 Subtes UTBK-SNBT
            </h2>
            <p
              className="mt-1 text-sm sm:text-base"
              style={{ color: "var(--warna-teks-sekunder)" }}
            >
              Setiap subtes dikerjakan secara berurutan dan otomatis terkunci
              setelah selesai.
            </p>
          </div>

          <div
            className="overflow-hidden rounded-2xl border"
            style={{
              backgroundColor: "var(--warna-permukaan)",
              borderColor: "var(--warna-garis-batas)",
            }}
          >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr
                    style={{
                      backgroundColor: "var(--warna-permukaan-lembut)",
                      color: "var(--warna-teks-utama)",
                    }}
                  >
                    <th className="px-4 py-3.5 font-semibold">Urutan</th>
                    <th className="px-4 py-3.5 font-semibold">Kode</th>
                    <th className="px-4 py-3.5 font-semibold">Nama Subtes</th>
                    <th className="px-4 py-3.5 font-semibold text-right">
                      Jumlah Soal
                    </th>
                    <th className="px-4 py-3.5 font-semibold text-right">
                      Durasi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {manifest.daftar_subtes.map((subtes) => (
                    <tr
                      key={subtes.kode}
                      className="border-t"
                      style={{ borderColor: "var(--warna-garis-batas)" }}
                    >
                      <td className="angka-tabular px-4 py-3.5 font-semibold">
                        {subtes.urutan}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className="inline-block rounded-lg px-2.5 py-1 text-xs font-bold"
                          style={{
                            backgroundColor: "var(--warna-primer-lembut)",
                            color: "var(--warna-primer)",
                          }}
                        >
                          {subtes.kode}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3.5 font-medium"
                        style={{ color: "var(--warna-teks-utama)" }}
                      >
                        {subtes.nama}
                      </td>
                      <td
                        className="angka-tabular px-4 py-3.5 text-right"
                        style={{ color: "var(--warna-teks-sekunder)" }}
                      >
                        {subtes.jumlah_soal} soal
                      </td>
                      <td
                        className="angka-tabular px-4 py-3.5 text-right"
                        style={{ color: "var(--warna-teks-sekunder)" }}
                      >
                        {subtes.durasi_menit} menit
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Alur Pengerjaan & Tata Tertib */}
        <section className="mx-auto max-w-6xl px-4 py-8 pb-16 sm:px-6 sm:py-12">
          <div className="mb-6">
            <h2
              className="text-2xl font-bold tracking-tight"
              style={{ color: "var(--warna-teks-utama)" }}
            >
              Alur Pengerjaan &amp; Tata Tertib
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {LANGKAH_PENGERJAAN.map((langkah) => (
              <div
                key={langkah.nomor}
                className="rounded-2xl border p-5"
                style={{
                  backgroundColor: "var(--warna-permukaan)",
                  borderColor: "var(--warna-garis-batas)",
                }}
              >
                <span
                  className="angka-tabular inline-block rounded-lg px-2.5 py-1 text-xs font-bold"
                  style={{
                    backgroundColor: "var(--warna-permukaan-lembut)",
                    color: "var(--warna-primer)",
                  }}
                >
                  Langkah {langkah.nomor}
                </span>
                <h3
                  className="mt-3 text-base font-bold"
                  style={{ color: "var(--warna-teks-utama)" }}
                >
                  {langkah.judul}
                </h3>
                <p
                  className="mt-1.5 text-sm leading-relaxed"
                  style={{ color: "var(--warna-teks-sekunder)" }}
                >
                  {langkah.deskripsi}
                </p>
              </div>
            ))}
          </div>

          {/* Catatan Deteksi Pindah Tab & Auto-Save */}
          <div
            className="mt-6 flex flex-col gap-3 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between"
            style={{
              backgroundColor: "var(--warna-permukaan-lembut)",
              borderColor: "var(--warna-garis-batas)",
            }}
          >
            <div className="flex items-start gap-3">
              <ShieldAlert
                className="mt-0.5 h-5 w-5 shrink-0"
                style={{ color: "var(--warna-primer)" }}
              />
              <div className="text-sm">
                <p
                  className="font-semibold"
                  style={{ color: "var(--warna-teks-utama)" }}
                >
                  Pengawasan Fokus &amp; Penyimpanan Otomatis
                </p>
                <p
                  className="mt-0.5"
                  style={{ color: "var(--warna-teks-sekunder)" }}
                >
                  Perpindahan tab/aplikasi akan tercatat sebagai pengingat fokus
                  tanpa diskualifikasi. Jawaban tersimpan otomatis setiap 3
                  detik.
                </p>
              </div>
            </div>

            <div
              className="flex shrink-0 items-center gap-2 text-xs font-semibold"
              style={{ color: "var(--warna-primer)" }}
            >
              <Lock className="h-4 w-4" />
              <span>Subtest-Locking Aktif</span>
              <BookOpen className="ml-2 h-4 w-4" />
              <span>170 Soal</span>
            </div>
          </div>
        </section>
      </main>

      <footer
        className="border-t py-6 text-center text-xs"
        style={{
          backgroundColor: "var(--warna-permukaan)",
          borderColor: "var(--warna-garis-batas)",
          color: "var(--warna-teks-sekunder)",
        }}
      >
        TryOut PKSE UNRI &bull; Simulasi UTBK-SNBT
      </footer>

      <ModalMulaiTryOut
        terbuka={modalTerbuka}
        onTutup={() => setModalTerbuka(false)}
        paketId={manifest.id_paket}
      />
    </div>
  );
}
