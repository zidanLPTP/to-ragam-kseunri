import fs from "node:fs";
import path from "node:path";
import manifestPaket from "@/data/publik/manifest-to-1-publik.json";
import type { KodeSubtes, SoalPrivat } from "./kalkulator-skor-utbk";

export interface SoalLengkap {
  id_soal: string;
  nomor: number;
  stimulus: string | null;
  pertanyaan: string;
  tabel_soal: string | null;
  gambar_soal: string | null;
  opsi: Record<"A" | "B" | "C" | "D" | "E", string>;
  bobot_kesulitan: number;
  kunci_jawaban: string;
  pembahasan: string;
}

export interface DataSubtesLengkap {
  urutan: number;
  kode: KodeSubtes;
  nama: string;
  jumlah_soal: number;
  durasi_menit: number;
  petunjuk: string;
  daftar_soal: SoalLengkap[];
}

/**
 * Memuat seluruh 7 file soal privat dari src/data/privat/ (khusus sisi server).
 */
export function muatSemuaSoalPrivat(): DataSubtesLengkap[] {
  return manifestPaket.daftar_subtes.map((item) => {
    const jalurFile = path.join(
      process.cwd(),
      "src",
      "data",
      "privat",
      item.file_privat
    );
    const isiMentah = fs.readFileSync(jalurFile, "utf-8");
    return JSON.parse(isiMentah) as DataSubtesLengkap;
  });
}

/**
 * Mengonversi data subtes lengkap menjadi peta SoalPrivat per kode subtes
 * untuk kebutuhan kalkulator skor UTBK.
 */
export function siapkanPetaSoalPrivat(
  semuaSubtes: DataSubtesLengkap[]
): Record<KodeSubtes, SoalPrivat[]> {
  const peta = {} as Record<KodeSubtes, SoalPrivat[]>;

  for (const subtes of semuaSubtes) {
    peta[subtes.kode] = subtes.daftar_soal.map((soal) => ({
      id: soal.id_soal,
      kunci_jawaban: soal.kunci_jawaban,
      bobot_kesulitan: soal.bobot_kesulitan,
    }));
  }

  return peta;
}
