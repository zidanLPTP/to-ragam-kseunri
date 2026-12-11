"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Grid,
  Loader2,
  X,
} from "lucide-react";
import type {
  DataSubtesPublik,
  InfoSubtesRingkas,
} from "@/lib/pemuat-soal-publik";
import { LayarIstirahatSubtes } from "./LayarIstirahatSubtes";
import { LayarPilihSubtes } from "./LayarPilihSubtes";
import { ModalPeringatanTab } from "./ModalPeringatanTab";
import { RenderStimulus, type TipeStimulus } from "./RenderStimulus";

interface RuangUjianClientProps {
  sesiId: string;
}

interface DataSesiApi {
  mode_simulasi?: boolean;
  sesi_id: string;
  status_ujian: string;
  arahkan_ke_hasil?: boolean;
  subtes_aktif: number;
  status_subtes?: Record<string, string>;
  sisa_waktu_detik: number;
  waktu_mulai_subtes: string | null;
  jawaban_peserta: Record<string, string>;
  ragu_ragu: Record<string, boolean>;
  jumlah_keluar_tab: number;
  daftar_subtes?: InfoSubtesRingkas[];
  subtes: DataSubtesPublik;
  info_subtes_berikutnya: InfoSubtesRingkas | null;
}

const HURUF_OPSI = ["A", "B", "C", "D", "E"] as const;

function formatWaktuDetik(totalDetik: number): string {
  const detikAman = Math.max(0, totalDetik);
  const menit = Math.floor(detikAman / 60);
  const detik = detikAman % 60;
  return `${String(menit).padStart(2, "0")}:${String(detik).padStart(2, "0")}`;
}

export function RuangUjianClient({ sesiId }: RuangUjianClientProps) {
  const router = useRouter();
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanError, setPesanError] = useState<string | null>(null);
  const [statusUjian, setStatusUjian] = useState<string>("memilih_subtes");
  const [subtesAktif, setSubtesAktif] = useState<number>(1);
  const [statusSubtes, setStatusSubtes] = useState<Record<string, string>>({});
  const [daftarSubtes, setDaftarSubtes] = useState<InfoSubtesRingkas[]>([]);
  const [dataSubtes, setDataSubtes] = useState<DataSubtesPublik | null>(null);
  const [infoBerikutnya, setInfoBerikutnya] =
    useState<InfoSubtesRingkas | null>(null);

  const [indeksSoal, setIndeksSoal] = useState(0);
  const [sisaDetik, setSisaDetik] = useState(0);
  const [jawabanPeserta, setJawabanPeserta] = useState<Record<string, string>>(
    {}
  );
  const [raguRagu, setRaguRagu] = useState<Record<string, boolean>>({});
  const [jumlahKeluarTab, setJumlahKeluarTab] = useState(0);
  const [modalTabTerbuka, setModalTabTerbuka] = useState(false);
  const [drawerMobileTerbuka, setDrawerMobileTerbuka] = useState(false);
  const [statusSimpan, setStatusSimpan] = useState<"tersimpan" | "menyimpan">(
    "tersimpan"
  );
  const [sedangTransisi, setSedangTransisi] = useState(false);

  const timerDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sudahAutoSelesaiRef = useRef(false);

  const kunciLokal = `progres_ujian_${sesiId}`;

  const muatSesi = useCallback(
    async (
      subtesSimulasi?: number,
      waktuMulaiSimulasi?: string,
      statusSimulasi?: string
    ) => {
      sudahAutoSelesaiRef.current = false;

      try {
        const query = new URLSearchParams();
        if (subtesSimulasi) query.set("subtes", String(subtesSimulasi));
        if (waktuMulaiSimulasi) query.set("waktu_mulai", waktuMulaiSimulasi);
        if (statusSimulasi) query.set("status", statusSimulasi);

        const qs = query.toString() ? `?${query.toString()}` : "";
        const respons = await fetch(`/api/sesi/${sesiId}${qs}`, {
          cache: "no-store",
        });
        const data = (await respons.json()) as DataSesiApi & {
          pesan?: string;
        };

        if (!respons.ok) {
          setPesanError(data.pesan || "Gagal memuat sesi ujian.");
          setSedangMemuat(false);
          return;
        }

        if (data.arahkan_ke_hasil || data.status_ujian === "selesai") {
          router.replace(`/hasil/${sesiId}`);
          return;
        }

        // Gabungkan dengan progres localStorage jika ada
        let jawabanGabungan = data.jawaban_peserta ?? {};
        let raguGabungan = data.ragu_ragu ?? {};
        try {
          const mentahLokal = localStorage.getItem(kunciLokal);
          if (mentahLokal) {
            const lokal = JSON.parse(mentahLokal) as {
              jawaban_peserta?: Record<string, string>;
              ragu_ragu?: Record<string, boolean>;
            };
            jawabanGabungan = {
              ...jawabanGabungan,
              ...(lokal.jawaban_peserta ?? {}),
            };
            raguGabungan = {
              ...raguGabungan,
              ...(lokal.ragu_ragu ?? {}),
            };
          }
        } catch {
          // Abaikan error localStorage
        }

        setStatusUjian(data.status_ujian);
        setSubtesAktif(data.subtes_aktif);
        if (data.status_subtes) setStatusSubtes(data.status_subtes);
        if (data.daftar_subtes) setDaftarSubtes(data.daftar_subtes);
        setDataSubtes(data.subtes);
        setInfoBerikutnya(data.info_subtes_berikutnya);
        setSisaDetik(data.sisa_waktu_detik);
        setJawabanPeserta(jawabanGabungan);
        setRaguRagu(raguGabungan);
        setJumlahKeluarTab(data.jumlah_keluar_tab ?? 0);
        setIndeksSoal(0);
      } catch {
        setPesanError("Tidak dapat terhubung ke server. Periksa koneksi Anda.");
      } finally {
        setSedangMemuat(false);
      }
    },
    [kunciLokal, router, sesiId]
  );

  useEffect(() => {
    let aktif = true;
    Promise.resolve().then(() => {
      if (aktif) {
        void muatSesi();
      }
    });
    return () => {
      aktif = false;
    };
  }, [muatSesi]);

  const jadwalkanSimpanServer = useCallback(
    (
      jawabanBaru: Record<string, string>,
      raguBaru: Record<string, boolean>,
      keluarTabBaru: number
    ) => {
      try {
        localStorage.setItem(
          kunciLokal,
          JSON.stringify({
            jawaban_peserta: jawabanBaru,
            ragu_ragu: raguBaru,
          })
        );
      } catch {
        // Abaikan error localStorage
      }

      setStatusSimpan("menyimpan");

      if (timerDebounceRef.current) {
        clearTimeout(timerDebounceRef.current);
      }

      timerDebounceRef.current = setTimeout(async () => {
        try {
          await fetch("/api/simpan-progres", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sesi_id: sesiId,
              jawaban_peserta: jawabanBaru,
              ragu_ragu: raguBaru,
              jumlah_keluar_tab: keluarTabBaru,
              aksi: "simpan",
            }),
          });
        } finally {
          setStatusSimpan("tersimpan");
        }
      }, 3000);
    },
    [kunciLokal, sesiId]
  );

  const tanganiSelesaikanSemua = useCallback(async () => {
    let namaPeserta = "Peserta";
    let asalSma = "-";
    try {
      const infoSesi = localStorage.getItem("sesi_tryout_aktif");
      if (infoSesi) {
        const parsed = JSON.parse(infoSesi) as {
          nama_lengkap?: string;
          asal_sma?: string;
        };
        namaPeserta = parsed.nama_lengkap || namaPeserta;
        asalSma = parsed.asal_sma || asalSma;
      }
    } catch {
      // Abaikan error localStorage
    }

    const respSelesai = await fetch("/api/selesaikan-ujian", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sesi_id: sesiId,
        jawaban_peserta_lokal: jawabanPeserta,
        nama_lengkap: namaPeserta,
        asal_sma: asalSma,
        jumlah_keluar_tab: jumlahKeluarTab,
      }),
    });

    if (respSelesai.ok) {
      const dataHasil = await respSelesai.json();
      try {
        localStorage.setItem(
          `hasil_ujian_${sesiId}`,
          JSON.stringify({
            ...dataHasil,
            nama_lengkap: namaPeserta,
            asal_sma: asalSma,
          })
        );
      } catch {
        // Abaikan error localStorage
      }
    }

    router.push(`/hasil/${sesiId}`);
  }, [jawabanPeserta, jumlahKeluarTab, router, sesiId]);

  const tanganiPilihSubtes = useCallback(
    async (urutan: number) => {
      if (sedangTransisi) return;
      setSedangTransisi(true);
      try {
        const respons = await fetch("/api/simpan-progres", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sesi_id: sesiId,
            aksi: "mulai_subtes_tertentu",
            subtes_tujuan: urutan,
          }),
        });
        const data = await respons.json();
        setSedangMemuat(true);
        await muatSesi(urutan, data.waktu_mulai_subtes, "berlangsung");
      } finally {
        setSedangTransisi(false);
      }
    },
    [muatSesi, sedangTransisi, sesiId]
  );

  const tanganiSelesaikanSubtes = useCallback(async () => {
    if (sedangTransisi) return;
    setSedangTransisi(true);

    if (timerDebounceRef.current) {
      clearTimeout(timerDebounceRef.current);
    }

    try {
      const respons = await fetch("/api/simpan-progres", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sesi_id: sesiId,
          jawaban_peserta: jawabanPeserta,
          ragu_ragu: raguRagu,
          jumlah_keluar_tab: jumlahKeluarTab,
          aksi: "selesaikan_subtes",
        }),
      });
      const data = await respons.json();

      const statusBaru = { ...statusSubtes, [String(subtesAktif)]: "selesai" };
      setStatusSubtes(statusBaru);

      const semuaSelesai =
        Boolean(data.semua_subtes_selesai) ||
        [1, 2, 3, 4, 5, 6, 7].every((n) => statusBaru[String(n)] === "selesai");

      if (semuaSelesai) {
        await tanganiSelesaikanSemua();
        return;
      }

      setStatusUjian("memilih_subtes");
    } finally {
      setSedangTransisi(false);
    }
  }, [
    jawabanPeserta,
    jumlahKeluarTab,
    raguRagu,
    sedangTransisi,
    sesiId,
    statusSubtes,
    subtesAktif,
    tanganiSelesaikanSemua,
  ]);

  const tanganiMulaiBerikutnya = useCallback(async () => {
    if (sedangTransisi) return;
    setSedangTransisi(true);

    try {
      const respons = await fetch("/api/simpan-progres", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sesi_id: sesiId,
          aksi: "mulai_subtes_berikutnya",
        }),
      });
      const data = await respons.json();
      const subtesBaru = subtesAktif + 1;
      setSedangMemuat(true);
      await muatSesi(subtesBaru, data.waktu_mulai_subtes);
    } finally {
      setSedangTransisi(false);
    }
  }, [muatSesi, sedangTransisi, sesiId, subtesAktif]);

  // Timer hitung mundur per detik
  useEffect(() => {
    if (sedangMemuat || statusUjian !== "berlangsung") return;

    const interval = setInterval(() => {
      setSisaDetik((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (!sudahAutoSelesaiRef.current) {
            sudahAutoSelesaiRef.current = true;
            tanganiSelesaikanSubtes();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [sedangMemuat, statusUjian, tanganiSelesaikanSubtes]);

  // Deteksi pindah tab (visibilitychange) tanpa batas
  useEffect(() => {
    if (statusUjian !== "berlangsung") return;

    function saatVisibilitasBerubah() {
      if (document.hidden) {
        setJumlahKeluarTab((prev) => {
          const nilaiBaru = prev + 1;
          jadwalkanSimpanServer(jawabanPeserta, raguRagu, nilaiBaru);
          return nilaiBaru;
        });
        setModalTabTerbuka(true);
      }
    }

    document.addEventListener("visibilitychange", saatVisibilitasBerubah);
    return () => {
      document.removeEventListener("visibilitychange", saatVisibilitasBerubah);
    };
  }, [jadwalkanSimpanServer, jawabanPeserta, raguRagu, statusUjian]);

  // Proteksi ringan anti-inspect (klik kanan & shortcut DevTools) saat ujian berlangsung
  useEffect(() => {
    if (statusUjian !== "berlangsung") return;

    function cegahKlikKanan(e: MouseEvent) {
      e.preventDefault();
    }

    function cegahShortcutDevTools(e: KeyboardEvent) {
      const tombol = e.key.toUpperCase();
      if (
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && (tombol === "I" || tombol === "J" || tombol === "C")) ||
        (e.ctrlKey && tombol === "U")
      ) {
        e.preventDefault();
      }
    }

    document.addEventListener("contextmenu", cegahKlikKanan);
    document.addEventListener("keydown", cegahShortcutDevTools);
    return () => {
      document.removeEventListener("contextmenu", cegahKlikKanan);
      document.removeEventListener("keydown", cegahShortcutDevTools);
    };
  }, [statusUjian]);

  function pilihJawaban(idSoal: string, huruf: string) {
    const jawabanBaru = { ...jawabanPeserta, [idSoal]: huruf };
    setJawabanPeserta(jawabanBaru);
    jadwalkanSimpanServer(jawabanBaru, raguRagu, jumlahKeluarTab);
  }

  function toggleRaguRagu(idSoal: string) {
    const raguBaru = { ...raguRagu, [idSoal]: !raguRagu[idSoal] };
    setRaguRagu(raguBaru);
    jadwalkanSimpanServer(jawabanPeserta, raguBaru, jumlahKeluarTab);
  }

  if (sedangMemuat) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6">
        <Loader2
          className="h-8 w-8 animate-spin"
          style={{ color: "var(--warna-primer)" }}
        />
        <p
          className="text-sm font-medium"
          style={{ color: "var(--warna-teks-sekunder)" }}
        >
          Memuat ruang ujian...
        </p>
      </div>
    );
  }

  if (pesanError || !dataSubtes) {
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
            style={{ color: "var(--warna-bahaya-teks)" }}
          >
            {pesanError || "Data soal tidak tersedia."}
          </p>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--warna-primer)" }}
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  if (statusUjian === "memilih_subtes") {
    return (
      <LayarPilihSubtes
        daftarSubtes={daftarSubtes}
        statusSubtes={statusSubtes}
        sedangMemuat={sedangTransisi}
        onPilihSubtes={tanganiPilihSubtes}
        onSelesaikanSemua={tanganiSelesaikanSemua}
      />
    );
  }

  if (statusUjian === "istirahat" && infoBerikutnya) {
    return (
      <LayarIstirahatSubtes
        subtesSelesaiUrutan={dataSubtes.urutan}
        subtesSelesaiNama={dataSubtes.nama}
        subtesBerikutnya={infoBerikutnya}
        sedangMemuat={sedangTransisi}
        onMulaiBerikutnya={tanganiMulaiBerikutnya}
      />
    );
  }

  const soalAktif = dataSubtes.daftar_soal[indeksSoal];
  const totalSoal = dataSubtes.daftar_soal.length;
  const jawabanTerpilih = jawabanPeserta[soalAktif.id_soal];
  const sedangRagu = Boolean(raguRagu[soalAktif.id_soal]);

  return (
    <div className="min-h-dvh flex flex-col pb-20 lg:pb-0">
      {/* Header Sticky Ringkas */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.92)",
          borderColor: "var(--warna-garis-batas)",
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold"
              style={{
                backgroundColor: "var(--warna-primer-lembut)",
                color: "var(--warna-primer)",
              }}
            >
              {dataSubtes.kode}
            </span>
            <span
              className="truncate text-sm font-semibold sm:text-base"
              style={{ color: "var(--warna-teks-utama)" }}
            >
              {dataSubtes.nama}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span
              className="hidden items-center gap-1 text-xs font-medium sm:inline-flex"
              style={{ color: "var(--warna-teks-sekunder)" }}
            >
              {statusSimpan === "menyimpan" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <CheckCircle2
                    className="h-3.5 w-3.5"
                    style={{ color: "var(--warna-primer)" }}
                  />
                  Tersimpan
                </>
              )}
            </span>

            <div
              className="angka-tabular flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-bold"
              style={{
                backgroundColor:
                  sisaDetik <= 60
                    ? "var(--warna-bahaya-latar)"
                    : "var(--warna-latar-utama)",
                borderColor: "var(--warna-garis-batas)",
                color:
                  sisaDetik <= 60
                    ? "var(--warna-bahaya-teks)"
                    : "var(--warna-teks-utama)",
              }}
            >
              <Clock className="h-4 w-4" />
              {formatWaktuDetik(sisaDetik)}
            </div>

            <button
              type="button"
              onClick={() => setDrawerMobileTerbuka(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold lg:hidden"
              style={{
                backgroundColor: "var(--warna-permukaan)",
                borderColor: "var(--warna-garis-batas)",
                color: "var(--warna-teks-utama)",
              }}
            >
              <Grid className="h-4 w-4" />
              Daftar Soal
            </button>
          </div>
        </div>
      </header>

      {/* Konten Utama: Split-Screen Desktop (70% Kiri / 30% Kanan) */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Kolom Kiri (70% -> 8 kolom) */}
          <section className="lg:col-span-8">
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
                  Soal Nomor {soalAktif.nomor} dari {totalSoal}
                </span>

                <button
                  type="button"
                  onClick={() => toggleRaguRagu(soalAktif.id_soal)}
                  className="hidden min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors lg:inline-flex"
                  style={{
                    backgroundColor: sedangRagu
                      ? "var(--warna-ragu-latar)"
                      : "var(--warna-latar-utama)",
                    borderColor: sedangRagu
                      ? "var(--warna-ragu-batas)"
                      : "var(--warna-garis-batas)",
                    color: sedangRagu
                      ? "var(--warna-ragu-teks)"
                      : "var(--warna-teks-sekunder)",
                  }}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {sedangRagu ? "Ditandai Ragu-Ragu" : "Tandai Ragu-Ragu"}
                </button>
              </div>

              <RenderStimulus
                stimulus={soalAktif.stimulus as TipeStimulus}
                nomorSoal={soalAktif.nomor}
              />

              {soalAktif.gambar_soal && (
                <div className="mb-5 overflow-hidden rounded-xl border p-2" style={{ borderColor: "var(--warna-garis-batas)" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={soalAktif.gambar_soal}
                    alt={`Ilustrasi soal nomor ${soalAktif.nomor}`}
                    className="mx-auto max-h-80 w-auto object-contain"
                  />
                </div>
              )}

              {soalAktif.tabel_soal && (
                <div
                  className="mb-5 overflow-x-auto"
                  dangerouslySetInnerHTML={{ __html: soalAktif.tabel_soal }}
                />
              )}

              <div className="teks-wacana-utbk mb-6 whitespace-pre-line font-medium">
                {soalAktif.pertanyaan}
              </div>

              {/* Opsi Jawaban A-E */}
              <div className="space-y-3">
                {HURUF_OPSI.map((huruf) => {
                  const terpilih = jawabanTerpilih === huruf;
                  return (
                    <button
                      key={huruf}
                      type="button"
                      data-terpilih={terpilih ? "true" : "false"}
                      onClick={() => pilihJawaban(soalAktif.id_soal, huruf)}
                      className="opsi-jawaban-utbk flex w-full items-start gap-3.5 p-3.5 text-left"
                    >
                      <span
                        className="angka-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                        style={{
                          backgroundColor: terpilih
                            ? "var(--warna-primer)"
                            : "var(--warna-permukaan-lembut)",
                          color: terpilih
                            ? "#FFFFFF"
                            : "var(--warna-teks-utama)",
                        }}
                      >
                        {huruf}
                      </span>
                      <span
                        className="pt-0.5 text-sm leading-relaxed sm:text-base"
                        style={{ color: "var(--warna-teks-utama)" }}
                      >
                        {soalAktif.opsi[huruf]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Navigasi Bawah Desktop */}
              <div className="mt-7 hidden items-center justify-between border-t pt-5 lg:flex" style={{ borderColor: "var(--warna-garis-batas)" }}>
                <button
                  type="button"
                  disabled={indeksSoal === 0}
                  onClick={() => setIndeksSoal((prev) => Math.max(0, prev - 1))}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 text-sm font-semibold disabled:opacity-40"
                  style={{
                    borderColor: "var(--warna-garis-batas)",
                    color: "var(--warna-teks-utama)",
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>

                {indeksSoal < totalSoal - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setIndeksSoal((prev) => Math.min(totalSoal - 1, prev + 1))
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-5 text-sm font-semibold text-white"
                    style={{ backgroundColor: "var(--warna-primer)" }}
                  >
                    Selanjutnya
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={sedangTransisi}
                    onClick={tanganiSelesaikanSubtes}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-60"
                    style={{ backgroundColor: "var(--warna-primer)" }}
                  >
                    {sedangTransisi ? "Menyimpan..." : "Selesaikan Subtes"}
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Kolom Kanan Desktop (30% -> 4 kolom) */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div
              className="sticky top-22 rounded-2xl border p-5"
              style={{
                backgroundColor: "var(--warna-permukaan)",
                borderColor: "var(--warna-garis-batas)",
                boxShadow: "var(--bayangan-kartu)",
              }}
            >
              <h2
                className="text-sm font-bold"
                style={{ color: "var(--warna-teks-utama)" }}
              >
                Navigasi Nomor Soal
              </h2>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {dataSubtes.daftar_soal.map((soal, idx) => {
                  const aktif = idx === indeksSoal;
                  const terjawab = Boolean(jawabanPeserta[soal.id_soal]);
                  const ragu = Boolean(raguRagu[soal.id_soal]);

                  let bg = "var(--warna-latar-utama)";
                  let warnaTeks = "var(--warna-teks-utama)";
                  let border = "var(--warna-garis-batas)";

                  if (ragu) {
                    bg = "var(--warna-ragu-latar)";
                    warnaTeks = "var(--warna-ragu-teks)";
                    border = "var(--warna-ragu-batas)";
                  } else if (terjawab) {
                    bg = "var(--warna-primer-lembut)";
                    warnaTeks = "var(--warna-primer)";
                    border = "var(--warna-primer)";
                  }

                  return (
                    <button
                      key={soal.id_soal}
                      type="button"
                      onClick={() => setIndeksSoal(idx)}
                      className="angka-tabular flex h-11 items-center justify-center rounded-xl border text-xs font-bold transition-all"
                      style={{
                        backgroundColor: bg,
                        color: warnaTeks,
                        borderColor: border,
                        boxShadow: aktif
                          ? "0 0 0 2px var(--warna-primer)"
                          : undefined,
                      }}
                    >
                      {soal.nomor}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={sedangTransisi}
                onClick={tanganiSelesaikanSubtes}
                className="mt-6 flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 text-sm font-semibold text-white transition-colors disabled:opacity-60"
                style={{ backgroundColor: "var(--warna-primer)" }}
              >
                {sedangTransisi ? "Menyimpan..." : "Selesaikan Subtes"}
              </button>
            </div>
          </aside>
        </div>
      </main>

      {/* Sticky Bottom Bar Android (< 1024px) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t px-3 py-2 lg:hidden"
        style={{
          backgroundColor: "var(--warna-permukaan)",
          borderColor: "var(--warna-garis-batas)",
        }}
      >
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2">
          <button
            type="button"
            disabled={indeksSoal === 0}
            onClick={() => setIndeksSoal((prev) => Math.max(0, prev - 1))}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-xl border px-3 text-xs font-semibold disabled:opacity-40"
            style={{
              borderColor: "var(--warna-garis-batas)",
              color: "var(--warna-teks-utama)",
            }}
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </button>

          <button
            type="button"
            onClick={() => toggleRaguRagu(soalAktif.id_soal)}
            className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border px-3 text-xs font-semibold"
            style={{
              backgroundColor: sedangRagu
                ? "var(--warna-ragu-latar)"
                : "var(--warna-latar-utama)",
              borderColor: sedangRagu
                ? "var(--warna-ragu-batas)"
                : "var(--warna-garis-batas)",
              color: sedangRagu
                ? "var(--warna-ragu-teks)"
                : "var(--warna-teks-sekunder)",
            }}
          >
            <Flag className="h-4 w-4" />
            Ragu
          </button>

          {indeksSoal < totalSoal - 1 ? (
            <button
              type="button"
              onClick={() =>
                setIndeksSoal((prev) => Math.min(totalSoal - 1, prev + 1))
              }
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-xl px-3 text-xs font-semibold text-white"
              style={{ backgroundColor: "var(--warna-primer)" }}
            >
              Selanjutnya
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={sedangTransisi}
              onClick={tanganiSelesaikanSubtes}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl px-3 text-xs font-semibold text-white disabled:opacity-60"
              style={{ backgroundColor: "var(--warna-primer)" }}
            >
              Selesaikan
            </button>
          )}
        </div>
      </nav>

      {/* Drawer Navigasi Nomor Soal Mobile */}
      {drawerMobileTerbuka && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/45 lg:hidden">
          <div
            className="w-full rounded-t-2xl border-t p-5"
            style={{
              backgroundColor: "var(--warna-permukaan)",
              borderColor: "var(--warna-garis-batas)",
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2
                className="text-base font-bold"
                style={{ color: "var(--warna-teks-utama)" }}
              >
                Daftar Soal ({dataSubtes.kode})
              </h2>
              <button
                type="button"
                onClick={() => setDrawerMobileTerbuka(false)}
                className="flex h-11 w-11 items-center justify-center rounded-xl border"
                style={{ borderColor: "var(--warna-garis-batas)" }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid max-h-64 grid-cols-5 gap-2 overflow-y-auto pb-2">
              {dataSubtes.daftar_soal.map((soal, idx) => {
                const aktif = idx === indeksSoal;
                const terjawab = Boolean(jawabanPeserta[soal.id_soal]);
                const ragu = Boolean(raguRagu[soal.id_soal]);

                return (
                  <button
                    key={soal.id_soal}
                    type="button"
                    onClick={() => {
                      setIndeksSoal(idx);
                      setDrawerMobileTerbuka(false);
                    }}
                    className="angka-tabular flex h-11 items-center justify-center rounded-xl border text-xs font-bold"
                    style={{
                      backgroundColor: ragu
                        ? "var(--warna-ragu-latar)"
                        : terjawab
                          ? "var(--warna-primer-lembut)"
                          : "var(--warna-latar-utama)",
                      color: ragu
                        ? "var(--warna-ragu-teks)"
                        : terjawab
                          ? "var(--warna-primer)"
                          : "var(--warna-teks-utama)",
                      borderColor: aktif
                        ? "var(--warna-primer)"
                        : "var(--warna-garis-batas)",
                    }}
                  >
                    {soal.nomor}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={sedangTransisi}
              onClick={() => {
                setDrawerMobileTerbuka(false);
                tanganiSelesaikanSubtes();
              }}
              className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 text-sm font-semibold text-white"
              style={{ backgroundColor: "var(--warna-primer)" }}
            >
              Selesaikan Subtes
            </button>
          </div>
        </div>
      )}

      <ModalPeringatanTab
        terbuka={modalTabTerbuka}
        jumlahKeluarTab={jumlahKeluarTab}
        onTutup={() => setModalTabTerbuka(false)}
      />
    </div>
  );
}
