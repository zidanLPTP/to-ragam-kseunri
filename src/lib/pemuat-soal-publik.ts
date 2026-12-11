import fs from "node:fs";
import path from "node:path";
import manifestPaket from "@/data/publik/manifest-to-1-publik.json";

export interface SoalPublik {
  id_soal: string;
  nomor: number;
  stimulus: string | null;
  pertanyaan: string;
  tabel_soal: string | null;
  gambar_soal: string | null;
  opsi: Record<"A" | "B" | "C" | "D" | "E", string>;
}

export interface DataSubtesPublik {
  urutan: number;
  kode: string;
  nama: string;
  jumlah_soal: number;
  durasi_menit: number;
  petunjuk: string;
  daftar_soal: SoalPublik[];
}

export interface InfoSubtesRingkas {
  urutan: number;
  kode: string;
  nama: string;
  jumlah_soal: number;
  durasi_menit: number;
}

/**
 * Mengambil metadata ringkas subtes berdasarkan nomor urutan (1-7).
 */
export function ambilInfoSubtes(urutan: number): InfoSubtesRingkas | null {
  const item = manifestPaket.daftar_subtes.find((s) => s.urutan === urutan);
  if (!item) return null;
  return {
    urutan: item.urutan,
    kode: item.kode,
    nama: item.nama,
    jumlah_soal: item.jumlah_soal,
    durasi_menit: item.durasi_menit,
  };
}

/**
 * Memuat data soal publik HANYA untuk urutan subtes tertentu dari src/data/publik/.
 */
export function muatSoalSubtesPublik(urutan: number): DataSubtesPublik | null {
  const item = manifestPaket.daftar_subtes.find((s) => s.urutan === urutan);
  if (!item) return null;

  const jalurFile = path.join(
    process.cwd(),
    "src",
    "data",
    "publik",
    item.file_publik
  );

  const isiMentah = fs.readFileSync(jalurFile, "utf-8");
  return JSON.parse(isiMentah) as DataSubtesPublik;
}
