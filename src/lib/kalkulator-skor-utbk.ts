export type KodeSubtes = "PU" | "PPU" | "PBM" | "PK" | "LBI" | "LBE" | "PM";

export interface SoalPrivat {
  id: string;
  kunci_jawaban: string;
  bobot_kesulitan: number;
}

export interface RincianSkorSubtes {
  kode: KodeSubtes;
  skor: number;
  jumlah_benar: number;
  jumlah_salah: number;
  jumlah_kosong: number;
  total_soal: number;
}

export interface HasilKalkulasiUtbk {
  skor_akhir: number;
  jumlah_benar_total: number;
  rincian_per_subtes: Record<KodeSubtes, RincianSkorSubtes>;
  peta_skor_subtes: Record<KodeSubtes, number>;
}

const DAFTAR_KODE_SUBTES: KodeSubtes[] = [
  "PU",
  "PPU",
  "PBM",
  "PK",
  "LBI",
  "LBE",
  "PM",
];

function bulatkanDuaDesimal(nilai: number): number {
  return Math.round(nilai * 100) / 100;
}

/**
 * Menghitung skor subtes skala UTBK (200–1000) berdasarkan bobot kesulitan.
 */
export function hitungSkorSubtes(
  daftarSoal: SoalPrivat[],
  jawabanPeserta: Record<string, string>
): Omit<RincianSkorSubtes, "kode"> {
  let bobotMaksimal = 0;
  let bobotPeserta = 0;
  let jumlahBenar = 0;
  let jumlahSalah = 0;
  let jumlahKosong = 0;

  for (const soal of daftarSoal) {
    const bobot = Number(soal.bobot_kesulitan) || 1;
    bobotMaksimal += bobot;

    const jawaban = jawabanPeserta[soal.id]?.trim();
    if (!jawaban) {
      jumlahKosong += 1;
      continue;
    }

    if (jawaban.toUpperCase() === soal.kunci_jawaban.trim().toUpperCase()) {
      bobotPeserta += bobot;
      jumlahBenar += 1;
    } else {
      jumlahSalah += 1;
    }
  }

  const rasio = bobotMaksimal > 0 ? bobotPeserta / bobotMaksimal : 0;
  const skor = bulatkanDuaDesimal(200 + 800 * rasio);

  return {
    skor,
    jumlah_benar: jumlahBenar,
    jumlah_salah: jumlahSalah,
    jumlah_kosong: jumlahKosong,
    total_soal: daftarSoal.length,
  };
}

/**
 * Menghitung Skor Akhir UTBK (rata-rata 7 subtes) dan rincian per subtes.
 */
export function hitungSkorAkhirUtbk(
  soalPerSubtes: Record<KodeSubtes, SoalPrivat[]>,
  jawabanPeserta: Record<string, string>
): HasilKalkulasiUtbk {
  const rincianPerSubtes = {} as Record<KodeSubtes, RincianSkorSubtes>;
  const petaSkorSubtes = {} as Record<KodeSubtes, number>;

  let totalSkorSubtes = 0;
  let jumlahBenarTotal = 0;

  for (const kode of DAFTAR_KODE_SUBTES) {
    const daftarSoal = soalPerSubtes[kode] ?? [];
    const hasil = hitungSkorSubtes(daftarSoal, jawabanPeserta);

    rincianPerSubtes[kode] = {
      kode,
      ...hasil,
    };
    petaSkorSubtes[kode] = hasil.skor;
    totalSkorSubtes += hasil.skor;
    jumlahBenarTotal += hasil.jumlah_benar;
  }

  const skorAkhir = bulatkanDuaDesimal(
    totalSkorSubtes / DAFTAR_KODE_SUBTES.length
  );

  return {
    skor_akhir: skorAkhir,
    jumlah_benar_total: jumlahBenarTotal,
    rincian_per_subtes: rincianPerSubtes,
    peta_skor_subtes: petaSkorSubtes,
  };
}
