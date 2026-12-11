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
        <div className="mb-6">
          <h1
            className="text-2xl font-bold tracking-tight sm:text-3xl"
            style={{ color: "var(--warna-teks-utama)" }}
          >
            Pilih Subtes Try Out
          </h1>
          <p
            className="mt-1.5 text-sm sm:text-base"
            style={{ color: "var(--warna-teks-sekunder)" }}
          >
            Pilih subtes yang ingin Anda kerjakan. Timer hanya berjalan saat
            Anda masuk ke dalam subtes ({jumlahSelesai} dari{" "}
            {daftarSubtes.length} subtes selesai).
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          {daftarSubtes.map((subtes) => {
            const sudahSelesai = statusSubtes[String(subtes.urutan)] === "selesai";

            return (
              <div
                key={subtes.kode}
                className="flex flex-col justify-between rounded-2xl border p-5"
                style={{
                  backgroundColor: sudahSelesai
                    ? "var(--warna-latar-utama)"
                    : "var(--warna-permukaan)",
                  borderColor: "var(--warna-garis-batas)",
                  opacity: sudahSelesai ? 0.8 : 1,
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-lg px-2.5 py-1 text-xs font-bold"
                      style={{
                        backgroundColor: sudahSelesai
                          ? "var(--warna-permukaan-lembut)"
                          : "var(--warna-primer-lembut)",
                        color: "var(--warna-primer)",
                      }}
                    >
                      {subtes.kode}
                    </span>

                    {sudahSelesai ? (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-semibold"
                        style={{ color: "var(--warna-primer)" }}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Selesai &amp; Terkunci
                      </span>
                    ) : (
                      <span
                        className="text-xs font-medium"
                        style={{ color: "var(--warna-teks-sekunder)" }}
                      >
                        Belum dikerjakan
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/images/subtes/${subtes.kode.toLowerCase()}.svg`}
                      alt={`Ikon ${subtes.nama}`}
                      className="h-10 w-10 shrink-0 rounded-xl object-contain"
                    />
                    <h2
                      className="text-base font-bold"
                      style={{ color: "var(--warna-teks-utama)" }}
                    >
                      {subtes.urutan}. {subtes.nama}
                    </h2>
                  </div>

                  <div
                    className="mt-2 flex items-center gap-4 text-xs"
                    style={{ color: "var(--warna-teks-sekunder)" }}
                  >
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" />
                      {subtes.jumlah_soal} soal
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {subtes.durasi_menit} menit
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  {sudahSelesai ? (
                    <button
                      type="button"
                      disabled
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold opacity-60"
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
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition-colors disabled:opacity-60"
                      style={{ backgroundColor: "var(--warna-primer)" }}
                    >
                      {sedangMemuat ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          Mulai Subtes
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
