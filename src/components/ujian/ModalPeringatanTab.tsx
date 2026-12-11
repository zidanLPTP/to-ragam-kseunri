"use client";

import { AlertTriangle } from "lucide-react";

interface ModalPeringatanTabProps {
  terbuka: boolean;
  jumlahKeluarTab: number;
  onTutup: () => void;
}

export function ModalPeringatanTab({
  terbuka,
  jumlahKeluarTab,
  onTutup,
}: ModalPeringatanTabProps) {
  if (!terbuka) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="judul-peringatan-tab"
    >
      <div
        className="w-full max-w-md rounded-2xl border p-6 shadow-xl"
        style={{
          backgroundColor: "var(--warna-permukaan)",
          borderColor: "var(--warna-garis-batas)",
        }}
      >
        <div
          className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl"
          style={{
            backgroundColor: "var(--warna-bahaya-latar)",
            color: "var(--warna-bahaya-teks)",
          }}
        >
          <AlertTriangle className="h-6 w-6" />
        </div>

        <h2
          id="judul-peringatan-tab"
          className="text-lg font-bold"
          style={{ color: "var(--warna-teks-utama)" }}
        >
          Tetap Fokus di Halaman Ujian
        </h2>

        <p
          className="mt-2 text-sm leading-relaxed"
          style={{ color: "var(--warna-teks-sekunder)" }}
        >
          Sistem mendeteksi Anda berpindah tab atau keluar dari layar ujian.
          Perpindahan tab tercatat sebanyak{" "}
          <strong style={{ color: "var(--warna-bahaya-teks)" }}>
            {jumlahKeluarTab} kali
          </strong>{" "}
          pada sesi ini.
        </p>

        <p
          className="mt-2 rounded-xl px-3.5 py-2.5 text-xs"
          style={{
            backgroundColor: "var(--warna-permukaan-lembut)",
            color: "var(--warna-teks-sekunder)",
          }}
        >
          Anda tetap dapat melanjutkan ujian seperti biasa tanpa diskualifikasi.
          Mohon menjaga kejujuran selama simulasi berlangsung.
        </p>

        <button
          type="button"
          onClick={onTutup}
          className="mt-5 flex min-h-[44px] w-full items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-colors"
          style={{ backgroundColor: "var(--warna-primer)" }}
        >
          Saya Mengerti, Lanjutkan Ujian
        </button>
      </div>
    </div>
  );
}
