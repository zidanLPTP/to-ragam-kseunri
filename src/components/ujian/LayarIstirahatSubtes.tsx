"use client";

import { ArrowRight, Coffee, Lock, Loader2, Clock, FileText } from "lucide-react";
import type { InfoSubtesRingkas } from "@/lib/pemuat-soal-publik";

interface LayarIstirahatSubtesProps {
  subtesSelesaiUrutan: number;
  subtesSelesaiNama: string;
  subtesBerikutnya: InfoSubtesRingkas;
  sedangMemuat: boolean;
  onMulaiBerikutnya: () => void;
}

export function LayarIstirahatSubtes({
  subtesSelesaiUrutan,
  subtesSelesaiNama,
  subtesBerikutnya,
  sedangMemuat,
  onMulaiBerikutnya,
}: LayarIstirahatSubtesProps) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div
        className="w-full max-w-lg rounded-2xl border p-6 sm:p-8"
        style={{
          backgroundColor: "var(--warna-permukaan)",
          borderColor: "var(--warna-garis-batas)",
          boxShadow: "var(--bayangan-kartu)",
        }}
      >
        <div
          className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold"
          style={{
            backgroundColor: "var(--warna-primer-lembut)",
            color: "var(--warna-primer)",
          }}
        >
          <Coffee className="h-4 w-4" />
          Jeda Istirahat Antar-Subtes
        </div>

        <h1
          className="mt-4 text-2xl font-bold tracking-tight"
          style={{ color: "var(--warna-teks-utama)" }}
        >
          Subtes {subtesSelesaiUrutan} ({subtesSelesaiNama}) Selesai
        </h1>

        <div
          className="mt-3 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
          style={{
            backgroundColor: "var(--warna-latar-utama)",
            borderColor: "var(--warna-garis-batas)",
            color: "var(--warna-teks-sekunder)",
          }}
        >
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            Subtes {subtesSelesaiUrutan} telah dikunci dan tidak dapat dibuka
            kembali. Timer berhenti selama Anda beristirahat.
          </span>
        </div>

        <div
          className="mt-6 rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--warna-permukaan-lembut)",
            borderColor: "var(--warna-garis-batas)",
          }}
        >
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: "var(--warna-primer)" }}
          >
            Subtes Berikutnya ({subtesBerikutnya.urutan} dari 7)
          </p>
          <h2
            className="mt-1 text-lg font-bold"
            style={{ color: "var(--warna-teks-utama)" }}
          >
            {subtesBerikutnya.kode} &mdash; {subtesBerikutnya.nama}
          </h2>

          <div
            className="mt-3 flex flex-wrap gap-4 text-sm"
            style={{ color: "var(--warna-teks-sekunder)" }}
          >
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-4 w-4" />
              <strong className="angka-tabular">
                {subtesBerikutnya.jumlah_soal}
              </strong>{" "}
              soal
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              <strong className="angka-tabular">
                {subtesBerikutnya.durasi_menit}
              </strong>{" "}
              menit
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onMulaiBerikutnya}
          disabled={sedangMemuat}
          className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold text-white transition-colors disabled:opacity-60"
          style={{ backgroundColor: "var(--warna-primer)" }}
        >
          {sedangMemuat ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Menyiapkan Subtes...
            </>
          ) : (
            <>
              Mulai Subtes Berikutnya
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
