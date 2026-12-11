import { NextResponse } from "next/server";
import manifestPaket from "@/data/publik/manifest-to-1-publik.json";
import { buatKlienSupabaseServer } from "@/lib/supabase-server";
import {
  ambilInfoSubtes,
  muatSoalSubtesPublik,
} from "@/lib/pemuat-soal-publik";

function hitungSisaDetik(
  waktuMulaiIso: string | null,
  durasiMenit: number
): number {
  if (!waktuMulaiIso) return durasiMenit * 60;
  const waktuMulaiMs = new Date(waktuMulaiIso).getTime();
  const batasSelesaiMs = waktuMulaiMs + durasiMenit * 60 * 1000;
  const sisaDetik = Math.floor((batasSelesaiMs - Date.now()) / 1000);
  return Math.max(0, sisaDetik);
}

export async function GET(
  request: Request,
  context: { params: Promise<{ sesiId: string }> }
) {
  try {
    const { sesiId } = await context.params;
    const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const kunciLayanan = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // Mode simulasi lokal jika Supabase belum dikonfigurasi
    if (!urlSupabase || !kunciLayanan || sesiId.startsWith("simulasi-")) {
      const { searchParams } = new URL(request.url);
      const subtesParam = Number(searchParams.get("subtes") || "1");
      const subtesAktif =
        subtesParam >= 1 && subtesParam <= 7 ? subtesParam : 1;
      const waktuMulaiParam = searchParams.get("waktu_mulai");

      const dataSubtes = muatSoalSubtesPublik(subtesAktif);
      if (!dataSubtes) {
        return NextResponse.json(
          { pesan: "Data subtes tidak ditemukan." },
          { status: 404 }
        );
      }

      const sisaWaktuDetik = hitungSisaDetik(
        waktuMulaiParam,
        dataSubtes.durasi_menit
      );

      return NextResponse.json({
        mode_simulasi: true,
        sesi_id: sesiId,
        status_ujian: searchParams.get("status") || "memilih_subtes",
        subtes_aktif: subtesAktif,
        sisa_waktu_detik: sisaWaktuDetik,
        waktu_mulai_subtes: waktuMulaiParam || null,
        jawaban_peserta: {},
        ragu_ragu: {},
        jumlah_keluar_tab: 0,
        daftar_subtes: manifestPaket.daftar_subtes,
        subtes: dataSubtes,
        info_subtes_berikutnya:
          subtesAktif < 7 ? ambilInfoSubtes(subtesAktif + 1) : null,
      });
    }

    const supabase = buatKlienSupabaseServer();
    const { data: sesi, error } = await supabase
      .from("sesi_ujian")
      .select(
        "id, paket_id, subtes_aktif, status_subtes, jawaban_peserta, ragu_ragu, waktu_mulai_subtes, jumlah_keluar_tab, status_ujian"
      )
      .eq("id", sesiId)
      .single();

    if (error || !sesi) {
      return NextResponse.json(
        { pesan: "Sesi ujian tidak ditemukan." },
        { status: 404 }
      );
    }

    if (sesi.status_ujian === "selesai") {
      return NextResponse.json({
        sesi_id: sesi.id,
        status_ujian: "selesai",
        arahkan_ke_hasil: true,
      });
    }

    const dataSubtes = muatSoalSubtesPublik(sesi.subtes_aktif);
    if (!dataSubtes) {
      return NextResponse.json(
        { pesan: "Data subtes aktif tidak ditemukan." },
        { status: 404 }
      );
    }

    const sisaWaktuDetik =
      sesi.status_ujian === "istirahat" ||
      sesi.status_ujian === "memilih_subtes"
        ? 0
        : hitungSisaDetik(sesi.waktu_mulai_subtes, dataSubtes.durasi_menit);

    return NextResponse.json({
      mode_simulasi: false,
      sesi_id: sesi.id,
      status_ujian: sesi.status_ujian,
      subtes_aktif: sesi.subtes_aktif,
      status_subtes: sesi.status_subtes,
      sisa_waktu_detik: sisaWaktuDetik,
      waktu_mulai_subtes: sesi.waktu_mulai_subtes,
      jawaban_peserta: sesi.jawaban_peserta ?? {},
      ragu_ragu: sesi.ragu_ragu ?? {},
      jumlah_keluar_tab: sesi.jumlah_keluar_tab ?? 0,
      daftar_subtes: manifestPaket.daftar_subtes,
      subtes: dataSubtes,
      info_subtes_berikutnya:
        sesi.subtes_aktif < 7 ? ambilInfoSubtes(sesi.subtes_aktif + 1) : null,
    });
  } catch {
    return NextResponse.json(
      { pesan: "Gagal memuat data sesi ujian." },
      { status: 500 }
    );
  }
}
