"use client";

import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Lock,
} from "lucide-react";
import type { InfoSubtesRingkas } from "@/lib/pemuat-soal-publik";

interface LayarPilihSubtesProps {
  daftarSubtes: InfoSubtesRingkas[];
  statusSubtes: Record<string, string>;
  sedangMemuat: boolean;
  onPilihSubtes: (urutan: number) => void;
  onSelesaikanSemua: () => void;
}

export function LayarPilihSubtes({
  daftarSubtes,
  statusSubtes,
  sedangMemuat,
  onPilihSubtes,
  onSelesaikanSemua,
}: LayarPilihSubtesProps) {
  const jumlahSelesai = daftarSubtes.filter(
    (s) => statusSubtes[String(s.urutan)] === "selesai"
  ).length;
  const semuaSelesai = jumlahSelesai === daftarSubtes.length;

  return (
    <div className="min-h-dvh py-8 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div
          className="mb-6 rounded-2xl border p-6"
          style={{
            backgroundColor: "var(--warna-permukaan)",
            borderColor: "var(--warna-garis-batas)",
            boxShadow: "var(--bayangan-kartu)",
          }}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1
                className="text-2xl font-bold tracking-tight sm:text-3xl"
                style={{ color: "var(--warna-teks-utama)" }}
              >
                Pilih Subtes Try Out
              </h1>
              <p
                className="mt-1 text-sm sm:text-base"
                style={{ color: "var(--warna-teks-sekunder)" }}
              >
                Silakan pilih subtes yang ingin dikerjakan. Waktu hanya berjalan
                saat Anda masuk ke dalam subtes.
              </p>
            </div>
            <div
              className="angka-tabular shrink-0 rounded-xl border px-4 py-2.5 text-center text-sm font-bold"
              style={{
                backgroundColor: "var(--warna-latar-utama)",
                borderColor: "var(--warna-garis-batas)",
                color: "var(--warna-primer)",
              }}
            >
              {jumlahSelesai} / {daftarSubtes.length} Selesai
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {daftarSubtes.map((subtes) => {
            const sudahSelesai =
              statusSubtes[String(subtes.urutan)] === "selesai";

            return (
              <div
                key={subtes.kode}
                className="flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-center sm:p-5"
                style={{
                  backgroundColor: sudahSelesai
                    ? "var(--warna-latar-utama)"
                    : "var(--warna-permukaan)",
                  borderColor: "var(--warna-garis-batas)",
                  opacity: sudahSelesai ? 0.78 : 1,
                }}
              >
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/images/subtes/${subtes.kode.toLowerCase()}.svg`}
                    alt={`Ikon ${subtes.nama}`}
                    className="h-12 w-12 shrink-0 rounded-xl object-contain"
                  />

                  <div>
                    <h2
                      className="text-base font-bold sm:text-lg"
                      style={{ color: "var(--warna-teks-utama)" }}
                    >
                      {subtes.urutan}. {subtes.nama}
                    </h2>

                    <div
                      className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm"
                      style={{ color: "var(--warna-teks-sekunder)" }}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5" />
                        {subtes.jumlah_soal} soal
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {subtes.durasi_menit} menit
                      </span>
                      {sudahSelesai && (
                        <span
                          className="inline-flex items-center gap-1 font-semibold"
                          style={{ color: "var(--warna-primer)" }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Sudah dikerjakan
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 sm:w-44">
                  {sudahSelesai ? (
                    <button
                      type="button"
                      disabled
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold opacity-65"
                      style={{
                        borderColor: "var(--warna-garis-batas)",
                        color: "var(--warna-teks-sekunder)",
                      }}
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Terkunci
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={sedangMemuat}
                      onClick={() => onPilihSubtes(subtes.urutan)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition-colors hover:opacity-95 disabled:opacity-60"
                      style={{ backgroundColor: "var(--warna-primer)" }}
                    >
                      {sedangMemuat ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          Mulai Kerjakan
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {semuaSelesai && (
          <div className="mt-6">
            <button
              type="button"
              disabled={sedangMemuat}
              onClick={onSelesaikanSemua}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 text-base font-semibold text-white"
              style={{ backgroundColor: "var(--warna-primer)" }}
            >
              Selesaikan Ujian &amp; Lihat Rapor
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
