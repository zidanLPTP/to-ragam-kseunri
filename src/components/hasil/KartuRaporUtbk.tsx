"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  CloudCheck,
  CloudOff,
  Home,
} from "lucide-react";
import type {
  KodeSubtes,
  RincianSkorSubtes,
} from "@/lib/kalkulator-skor-utbk";

export interface DataRaporUtbk {
  sesi_id: string;
  nama_lengkap: string;
  asal_sma: string;
  paket_id: string;
  skor_akhir: number;
  jumlah_benar_total: number;
  rincian_skor_subtes: Record<KodeSubtes, RincianSkorSubtes>;
  status_sinkron_sheets: boolean;
}

interface KartuRaporUtbkProps {
  sesiId: string;
  dataAwal: DataRaporUtbk | null;
}

const NAMA_SUBTES: Record<KodeSubtes, string> = {
  PU: "Penalaran Umum",
  PPU: "Pengetahuan & Pemahaman Umum",
  PBM: "Pemahaman Bacaan & Menulis",
  PK: "Pengetahuan Kuantitatif",
  LBI: "Literasi Bahasa Indonesia",
  LBE: "Literasi Bahasa Inggris",
  PM: "Penalaran Matematika",
};

const URUTAN_KODE: KodeSubtes[] = [
  "PU",
  "PPU",
  "PBM",
  "PK",
  "LBI",
  "LBE",
  "PM",
];

export function KartuRaporUtbk({ sesiId, dataAwal }: KartuRaporUtbkProps) {
  const [dataRapor, setDataRapor] = useState<DataRaporUtbk | null>(dataAwal);

  useEffect(() => {
    if (dataAwal) return;
    let aktif = true;
    Promise.resolve().then(() => {
      if (!aktif) return;
      try {
        const mentah = localStorage.getItem(`hasil_ujian_${sesiId}`);
        if (mentah) {
          const parsed = JSON.parse(mentah) as DataRaporUtbk;
          setDataRapor(parsed);
        }
      } catch {
        // Abaikan error localStorage
      }
    });
    return () => {
      aktif = false;
    };
  }, [dataAwal, sesiId]);

  if (!dataRapor) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-4">
        <div
          className="w-full max-w-md rounded-2xl border p-6 text-center"
          style={{
            backgroundColor: "var(--warna-permukaan)",
            borderColor: "var(--warna-garis-batas)",
          }}
        >
          <p
            className="text-base font-semibold"
            style={{ color: "var(--warna-teks-utama)" }}
          >
            Data hasil ujian belum ditemukan.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--warna-primer)" }}
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh py-8 sm:py-12">
      <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6">
        {/* Kartu Skor Utama */}
        <section
          className="rounded-2xl border p-6 sm:p-8"
          style={{
            backgroundColor: "var(--warna-permukaan)",
            borderColor: "var(--warna-garis-batas)",
            boxShadow: "var(--bayangan-kartu)",
          }}
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--warna-primer-lembut)",
                  color: "var(--warna-primer)",
                }}
              >
                <Award className="h-3.5 w-3.5" />
                Rapor Hasil Try Out UTBK-SNBT
              </span>

              <h1
                className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl"
                style={{ color: "var(--warna-teks-utama)" }}
              >
                {dataRapor.nama_lengkap}
              </h1>
              <p
                className="mt-1 text-sm"
                style={{ color: "var(--warna-teks-sekunder)" }}
              >
                {dataRapor.asal_sma} &bull; Paket Simulasi{" "}
                <strong className="uppercase">{dataRapor.paket_id || "TO-1"}</strong>
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium">
                <span
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5"
                  style={{
                    backgroundColor: "var(--warna-permukaan-lembut)",
                    color: "var(--warna-teks-utama)",
                  }}
                >
                  <CheckCircle2
                    className="h-4 w-4"
                    style={{ color: "var(--warna-primer)" }}
                  />
                  Total Benar:{" "}
                  <strong className="angka-tabular">
                    {dataRapor.jumlah_benar_total} / 170
                  </strong>
                </span>

                <span
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5"
                  style={{
                    backgroundColor: "var(--warna-latar-utama)",
                    color: "var(--warna-teks-sekunder)",
                  }}
                >
                  {dataRapor.status_sinkron_sheets ? (
                    <>
                      <CloudCheck
                        className="h-4 w-4"
                        style={{ color: "var(--warna-primer)" }}
                      />
                      Tersinkron ke Google Sheets
                    </>
                  ) : (
                    <>
                      <CloudOff className="h-4 w-4" />
                      Tersimpan di Sesi Lokal
                    </>
                  )}
                </span>
              </div>
            </div>

            <div
              className="rounded-2xl border px-7 py-5 text-center"
              style={{
                backgroundColor: "var(--warna-primer-lembut)",
                borderColor: "var(--warna-primer)",
              }}
            >
              <p
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--warna-primer)" }}
              >
                Skor Akhir UTBK
              </p>
              <p
                className="angka-tabular mt-1 text-4xl font-bold sm:text-5xl"
                style={{ color: "var(--warna-teks-utama)" }}
              >
                {dataRapor.skor_akhir.toFixed(2)}
              </p>
              <p
                className="mt-1 text-xs"
                style={{ color: "var(--warna-teks-sekunder)" }}
              >
                Skala 200 &ndash; 1000
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t pt-6 sm:flex-row" style={{ borderColor: "var(--warna-garis-batas)" }}>
            <Link
              href={`/hasil/${sesiId}/pembahasan`}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors"
              style={{ backgroundColor: "var(--warna-primer)" }}
            >
              <BookOpen className="h-4 w-4" />
              Lihat Pembahasan Lengkap (170 Soal)
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors"
              style={{
                backgroundColor: "var(--warna-permukaan)",
                borderColor: "var(--warna-garis-batas)",
                color: "var(--warna-teks-utama)",
              }}
            >
              <Home className="h-4 w-4" />
              Kembali ke Beranda
            </Link>
          </div>
        </section>

        {/* Grafik Perbandingan Skor 7 Subtes (CSS Murni) */}
        <section
          className="rounded-2xl border p-6"
          style={{
            backgroundColor: "var(--warna-permukaan)",
            borderColor: "var(--warna-garis-batas)",
          }}
        >
          <h2
            className="text-lg font-bold"
            style={{ color: "var(--warna-teks-utama)" }}
          >
            Perbandingan Skor 7 Subtes
          </h2>
          <div className="mt-5 space-y-3.5">
            {URUTAN_KODE.map((kode) => {
              const item = dataRapor.rincian_skor_subtes[kode];
              const skor = item?.skor ?? 200;
              const persen = Math.min(100, Math.max(0, (skor / 1000) * 100));

              return (
                <div key={kode} className="space-y-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span
                      className="font-semibold"
                      style={{ color: "var(--warna-teks-utama)" }}
                    >
                      {kode} &mdash; {NAMA_SUBTES[kode]}
                    </span>
                    <span
                      className="angka-tabular font-bold"
                      style={{ color: "var(--warna-primer)" }}
                    >
                      {skor.toFixed(2)}
                    </span>
                  </div>
                  <div
                    className="h-3 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: "var(--warna-permukaan-lembut)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${persen}%`,
                        backgroundColor: "var(--warna-primer)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Grid 7 Kartu Subtes */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {URUTAN_KODE.map((kode) => {
            const item = dataRapor.rincian_skor_subtes[kode];
            if (!item) return null;

            return (
              <div
                key={kode}
                className="rounded-2xl border p-5"
                style={{
                  backgroundColor: "var(--warna-permukaan)",
                  borderColor: "var(--warna-garis-batas)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-lg px-2.5 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: "var(--warna-primer-lembut)",
                      color: "var(--warna-primer)",
                    }}
                  >
                    {kode}
                  </span>
                  <span
                    className="angka-tabular text-xl font-bold"
                    style={{ color: "var(--warna-teks-utama)" }}
                  >
                    {item.skor.toFixed(2)}
                  </span>
                </div>

                <h3
                  className="mt-2.5 text-sm font-bold"
                  style={{ color: "var(--warna-teks-utama)" }}
                >
                  {NAMA_SUBTES[kode]}
                </h3>

                <div
                  className="mt-3 grid grid-cols-3 gap-2 border-t pt-3 text-center text-xs"
                  style={{ borderColor: "var(--warna-garis-batas)" }}
                >
                  <div>
                    <p style={{ color: "var(--warna-teks-sekunder)" }}>Benar</p>
                    <p
                      className="angka-tabular font-bold"
                      style={{ color: "var(--warna-primer)" }}
                    >
                      {item.jumlah_benar}
                    </p>
                  </div>
                  <div>
                    <p style={{ color: "var(--warna-teks-sekunder)" }}>Salah</p>
                    <p
                      className="angka-tabular font-bold"
                      style={{ color: "var(--warna-bahaya-teks)" }}
                    >
                      {item.jumlah_salah}
                    </p>
                  </div>
                  <div>
                    <p style={{ color: "var(--warna-teks-sekunder)" }}>
                      Kosong
                    </p>
                    <p
                      className="angka-tabular font-bold"
                      style={{ color: "var(--warna-teks-sekunder)" }}
                    >
                      {item.jumlah_kosong}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
