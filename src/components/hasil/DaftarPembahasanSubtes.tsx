"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, XCircle } from "lucide-react";
import type { DataSubtesLengkap } from "@/lib/pemuat-soal-privat";
import type {
  KodeSubtes,
  RincianSkorSubtes,
} from "@/lib/kalkulator-skor-utbk";

interface DaftarPembahasanSubtesProps {
  sesiId: string;
  semuaSubtes: DataSubtesLengkap[];
  jawabanServer: Record<string, string> | null;
  rincianSkorServer: Record<KodeSubtes, RincianSkorSubtes> | null;
}

type FilterStatus = "semua" | "benar" | "salah" | "kosong";

const HURUF_OPSI = ["A", "B", "C", "D", "E"] as const;

export function DaftarPembahasanSubtes({
  sesiId,
  semuaSubtes,
  jawabanServer,
  rincianSkorServer,
}: DaftarPembahasanSubtesProps) {
  const [kodeAktif, setKodeAktif] = useState<KodeSubtes>("PU");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("semua");
  const [indeksSoalAktif, setIndeksSoalAktif] = useState(0);
  const [jawabanPeserta, setJawabanPeserta] = useState<Record<string, string>>(
    jawabanServer ?? {}
  );
  const [rincianSkor, setRincianSkor] = useState<Record<
    KodeSubtes,
    RincianSkorSubtes
  > | null>(rincianSkorServer);

  useEffect(() => {
    if (jawabanServer) return;
    let aktif = true;
    Promise.resolve().then(() => {
      if (!aktif) return;
      try {
        const mentahHasil = localStorage.getItem(`hasil_ujian_${sesiId}`);
        if (mentahHasil) {
          const parsed = JSON.parse(mentahHasil) as {
            jawaban_peserta?: Record<string, string>;
            rincian_skor_subtes?: Record<KodeSubtes, RincianSkorSubtes>;
          };
          if (parsed.jawaban_peserta) {
            setJawabanPeserta(parsed.jawaban_peserta);
          }
          if (parsed.rincian_skor_subtes) {
            setRincianSkor(parsed.rincian_skor_subtes);
          }
        }
      } catch {
        // Abaikan error localStorage
      }
    });
    return () => {
      aktif = false;
    };
  }, [jawabanServer, sesiId]);

  const subtesAktif = useMemo(
    () => semuaSubtes.find((s) => s.kode === kodeAktif) ?? semuaSubtes[0],
    [kodeAktif, semuaSubtes]
  );

  const daftarSoalDenganStatus = useMemo(() => {
    return subtesAktif.daftar_soal.map((soal) => {
      const jawaban = jawabanPeserta[soal.id_soal]?.trim().toUpperCase() || "";
      const kunci = soal.kunci_jawaban.trim().toUpperCase();
      const status: Exclude<FilterStatus, "semua"> = !jawaban
        ? "kosong"
        : jawaban === kunci
          ? "benar"
          : "salah";

      return { soal, jawaban, kunci, status };
    });
  }, [jawabanPeserta, subtesAktif]);

  const soalTersaring = useMemo(() => {
    if (filterStatus === "semua") return daftarSoalDenganStatus;
    return daftarSoalDenganStatus.filter((item) => item.status === filterStatus);
  }, [daftarSoalDenganStatus, filterStatus]);

  const itemTerpilih =
    soalTersaring[indeksSoalAktif] ?? soalTersaring[0] ?? null;

  const skorSubtesTerpilih = rincianSkor?.[kodeAktif]?.skor;

  return (
    <div className="min-h-dvh pb-12">
      {/* Header Sticky */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.92)",
          borderColor: "var(--warna-garis-batas)",
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href={`/hasil/${sesiId}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold"
            style={{
              borderColor: "var(--warna-garis-batas)",
              color: "var(--warna-teks-utama)",
            }}
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Rapor
          </Link>

          <div className="flex items-center gap-2 text-sm font-bold" style={{ color: "var(--warna-primer)" }}>
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">Pembahasan 170 Soal</span>
            {typeof skorSubtesTerpilih === "number" && (
              <span
                className="angka-tabular rounded-lg px-2.5 py-1 text-xs"
                style={{
                  backgroundColor: "var(--warna-primer-lembut)",
                  color: "var(--warna-primer)",
                }}
              >
                Skor {kodeAktif}: {skorSubtesTerpilih.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Tab 7 Subtes */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {semuaSubtes.map((subtes) => {
            const aktif = subtes.kode === kodeAktif;
            return (
              <button
                key={subtes.kode}
                type="button"
                onClick={() => {
                  setKodeAktif(subtes.kode);
                  setIndeksSoalAktif(0);
                }}
                className="min-h-[44px] shrink-0 rounded-xl border px-4 text-xs font-bold transition-colors sm:text-sm"
                style={{
                  backgroundColor: aktif
                    ? "var(--warna-primer)"
                    : "var(--warna-permukaan)",
                  borderColor: aktif
                    ? "var(--warna-primer)"
                    : "var(--warna-garis-batas)",
                  color: aktif ? "#FFFFFF" : "var(--warna-teks-utama)",
                }}
              >
                {subtes.kode}
              </button>
            );
          })}
        </div>

        {/* Filter Status & Matriks Nomor */}
        <div
          className="rounded-2xl border p-4 sm:p-5"
          style={{
            backgroundColor: "var(--warna-permukaan)",
            borderColor: "var(--warna-garis-batas)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1
              className="text-base font-bold sm:text-lg"
              style={{ color: "var(--warna-teks-utama)" }}
            >
              {subtesAktif.kode} &mdash; {subtesAktif.nama}
            </h1>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "semua", label: "Semua" },
                  { id: "benar", label: "Benar" },
                  { id: "salah", label: "Salah" },
                  { id: "kosong", label: "Kosong" },
                ] as const
              ).map((tab) => {
                const aktif = filterStatus === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setFilterStatus(tab.id);
                      setIndeksSoalAktif(0);
                    }}
                    className="min-h-[36px] rounded-lg border px-3 text-xs font-semibold"
                    style={{
                      backgroundColor: aktif
                        ? "var(--warna-primer-lembut)"
                        : "var(--warna-latar-utama)",
                      borderColor: aktif
                        ? "var(--warna-primer)"
                        : "var(--warna-garis-batas)",
                      color: aktif
                        ? "var(--warna-primer)"
                        : "var(--warna-teks-sekunder)",
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {soalTersaring.map((item, idx) => {
              const aktif = itemTerpilih?.soal.id_soal === item.soal.id_soal;
              let bg = "#F3F4F6";
              let color = "#4B5563";
              let border = "#D1D5DB";

              if (item.status === "benar") {
                bg = "var(--warna-primer-lembut)";
                color = "var(--warna-primer)";
                border = "var(--warna-primer)";
              } else if (item.status === "salah") {
                bg = "var(--warna-bahaya-latar)";
                color = "var(--warna-bahaya-teks)";
                border = "#FCA5A5";
              }

              return (
                <button
                  key={item.soal.id_soal}
                  type="button"
                  onClick={() => setIndeksSoalAktif(idx)}
                  className="angka-tabular flex h-10 w-10 items-center justify-center rounded-xl border text-xs font-bold"
                  style={{
                    backgroundColor: bg,
                    color,
                    borderColor: border,
                    boxShadow: aktif
                      ? "0 0 0 2px var(--warna-teks-utama)"
                      : undefined,
                  }}
                >
                  {item.soal.nomor}
                </button>
              );
            })}
          </div>
        </div>

        {/* Kartu Detail Soal & Pembahasan */}
        {itemTerpilih ? (
          <div
            className="rounded-2xl border p-5 sm:p-7"
            style={{
              backgroundColor: "var(--warna-permukaan)",
              borderColor: "var(--warna-garis-batas)",
              boxShadow: "var(--bayangan-kartu)",
            }}
          >
            <div className="mb-4 flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--warna-garis-batas)" }}>
              <span
                className="angka-tabular text-sm font-bold"
                style={{ color: "var(--warna-primer)" }}
              >
                Soal Nomor {itemTerpilih.soal.nomor}
              </span>

              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
                style={{
                  backgroundColor:
                    itemTerpilih.status === "benar"
                      ? "var(--warna-primer-lembut)"
                      : itemTerpilih.status === "salah"
                        ? "var(--warna-bahaya-latar)"
                        : "#F3F4F6",
                  color:
                    itemTerpilih.status === "benar"
                      ? "var(--warna-primer)"
                      : itemTerpilih.status === "salah"
                        ? "var(--warna-bahaya-teks)"
                        : "#4B5563",
                }}
              >
                {itemTerpilih.status === "benar" && (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Jawaban Benar
                  </>
                )}
                {itemTerpilih.status === "salah" && (
                  <>
                    <XCircle className="h-3.5 w-3.5" />
                    Jawaban Salah
                  </>
                )}
                {itemTerpilih.status === "kosong" && "Tidak Dijawab"}
              </span>
            </div>

            {itemTerpilih.soal.stimulus && (
              <div
                className="teks-wacana-utbk mb-5 whitespace-pre-line rounded-xl border p-4"
                style={{
                  backgroundColor: "var(--warna-latar-utama)",
                  borderColor: "var(--warna-garis-batas)",
                }}
              >
                {itemTerpilih.soal.stimulus}
              </div>
            )}

            {itemTerpilih.soal.gambar_soal && (
              <div className="mb-5 overflow-hidden rounded-xl border p-2" style={{ borderColor: "var(--warna-garis-batas)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={itemTerpilih.soal.gambar_soal}
                  alt={`Ilustrasi soal nomor ${itemTerpilih.soal.nomor}`}
                  className="mx-auto max-h-80 w-auto object-contain"
                />
              </div>
            )}

            {itemTerpilih.soal.tabel_soal && (
              <div
                className="mb-5 overflow-x-auto"
                dangerouslySetInnerHTML={{
                  __html: itemTerpilih.soal.tabel_soal,
                }}
              />
            )}

            <div className="teks-wacana-utbk mb-6 whitespace-pre-line font-medium">
              {itemTerpilih.soal.pertanyaan}
            </div>

            <div className="space-y-3">
              {HURUF_OPSI.map((huruf) => {
                const adalahKunci = itemTerpilih.kunci === huruf;
                const adalahPilihanSiswa = itemTerpilih.jawaban === huruf;
                const salahPilih = adalahPilihanSiswa && !adalahKunci;

                let bg = "var(--warna-permukaan)";
                let border = "var(--warna-garis-batas)";

                if (adalahKunci) {
                  bg = "var(--warna-primer-lembut)";
                  border = "var(--warna-primer)";
                } else if (salahPilih) {
                  bg = "var(--warna-bahaya-latar)";
                  border = "#EF4444";
                }

                return (
                  <div
                    key={huruf}
                    className="flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    style={{ backgroundColor: bg, borderColor: border }}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className="angka-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                        style={{
                          backgroundColor: adalahKunci
                            ? "var(--warna-primer)"
                            : salahPilih
                              ? "var(--warna-bahaya-teks)"
                              : "var(--warna-permukaan-lembut)",
                          color:
                            adalahKunci || salahPilih
                              ? "#FFFFFF"
                              : "var(--warna-teks-utama)",
                        }}
                      >
                        {huruf}
                      </span>
                      <span
                        className="pt-0.5 text-sm sm:text-base"
                        style={{ color: "var(--warna-teks-utama)" }}
                      >
                        {itemTerpilih.soal.opsi[huruf]}
                      </span>
                    </div>

                    <div className="flex shrink-0 gap-2 pl-10 sm:pl-0">
                      {adalahKunci && (
                        <span
                          className="rounded-md px-2.5 py-1 text-xs font-bold text-white"
                          style={{ backgroundColor: "var(--warna-primer)" }}
                        >
                          Kunci Jawaban
                        </span>
                      )}
                      {adalahPilihanSiswa && (
                        <span
                          className="rounded-md px-2.5 py-1 text-xs font-bold"
                          style={{
                            backgroundColor: adalahKunci
                              ? "#FFFFFF"
                              : "var(--warna-bahaya-teks)",
                            color: adalahKunci
                              ? "var(--warna-primer)"
                              : "#FFFFFF",
                          }}
                        >
                          Jawaban Kamu
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Kotak Pembahasan Lengkap */}
            <div
              className="mt-6 rounded-2xl border p-5"
              style={{
                backgroundColor: "var(--warna-permukaan-lembut)",
                borderColor: "var(--warna-garis-batas)",
              }}
            >
              <h2
                className="text-sm font-bold uppercase tracking-wider"
                style={{ color: "var(--warna-primer)" }}
              >
                Pembahasan Lengkap
              </h2>
              <p
                className="teks-wacana-utbk mt-2 whitespace-pre-line text-sm sm:text-base"
                style={{ color: "var(--warna-teks-utama)" }}
              >
                {itemTerpilih.soal.pembahasan}
              </p>
            </div>
          </div>
        ) : (
          <div
            className="rounded-2xl border p-8 text-center text-sm"
            style={{
              backgroundColor: "var(--warna-permukaan)",
              borderColor: "var(--warna-garis-batas)",
              color: "var(--warna-teks-sekunder)",
            }}
          >
            Tidak ada soal dengan filter status ini pada subtes{" "}
            <strong>{subtesAktif.kode}</strong>.
          </div>
        )}
      </div>
    </div>
  );
}
