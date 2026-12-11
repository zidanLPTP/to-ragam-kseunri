import { NextResponse } from "next/server";
import { buatKlienSupabaseServer } from "@/lib/supabase-server";
import { hitungSkorAkhirUtbk } from "@/lib/kalkulator-skor-utbk";
import {
  muatSemuaSoalPrivat,
  siapkanPetaSoalPrivat,
} from "@/lib/pemuat-soal-privat";

interface PermintaanSelesaikanUjian {
  sesi_id: string;
  jawaban_peserta_lokal?: Record<string, string>;
  nama_lengkap?: string;
  asal_sma?: string;
  jumlah_keluar_tab?: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PermintaanSelesaikanUjian;
    const sesiId = body.sesi_id?.trim();

    if (!sesiId) {
      return NextResponse.json(
        { pesan: "ID sesi wajib disertakan." },
        { status: 400 }
      );
    }

    const semuaSubtesPrivat = muatSemuaSoalPrivat();
    const petaSoalPrivat = siapkanPetaSoalPrivat(semuaSubtesPrivat);

    const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const kunciLayanan = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const urlAppsScript = process.env.GOOGLE_APPS_SCRIPT_URL;

    // Mode simulasi lokal jika Supabase belum dikonfigurasi
    if (!urlSupabase || !kunciLayanan || sesiId.startsWith("simulasi-")) {
      const jawabanGabungan = body.jawaban_peserta_lokal ?? {};
      const hasilKalkulasi = hitungSkorAkhirUtbk(
        petaSoalPrivat,
        jawabanGabungan
      );

      let statusSinkronSheets = false;
      if (urlAppsScript) {
        try {
          const respSheets = await fetch(urlAppsScript, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              nama_lengkap: body.nama_lengkap || "Peserta Simulasi",
              asal_sma: body.asal_sma || "-",
              paket_id: "to-1",
              skor_akhir: hasilKalkulasi.skor_akhir,
              rincian_skor: hasilKalkulasi.peta_skor_subtes,
              jumlah_benar_total: hasilKalkulasi.jumlah_benar_total,
              jumlah_keluar_tab: body.jumlah_keluar_tab ?? 0,
            }),
          });
          statusSinkronSheets = respSheets.ok;
        } catch {
          statusSinkronSheets = false;
        }
      }

      return NextResponse.json({
        sukses: true,
        mode_simulasi: true,
        sesi_id: sesiId,
        skor_akhir: hasilKalkulasi.skor_akhir,
        jumlah_benar_total: hasilKalkulasi.jumlah_benar_total,
        rincian_skor_subtes: hasilKalkulasi.rincian_per_subtes,
        peta_skor_subtes: hasilKalkulasi.peta_skor_subtes,
        status_sinkron_sheets: statusSinkronSheets,
        jawaban_peserta: jawabanGabungan,
      });
    }

    const supabase = buatKlienSupabaseServer();

    const { data: sesi, error: errorSesi } = await supabase
      .from("sesi_ujian")
      .select(
        "id, peserta_id, paket_id, status_subtes, jawaban_peserta, jumlah_keluar_tab, status_ujian"
      )
      .eq("id", sesiId)
      .single();

    if (errorSesi || !sesi) {
      return NextResponse.json(
        { pesan: "Sesi ujian tidak ditemukan." },
        { status: 404 }
      );
    }

    if (sesi.status_ujian === "selesai") {
      return NextResponse.json(
        { pesan: "Ujian ini sudah selesai dan skor telah dikunci." },
        { status: 409 }
      );
    }

    const { data: peserta } = await supabase
      .from("peserta")
      .select("nama_lengkap, asal_sma")
      .eq("id", sesi.peserta_id)
      .single();

    const jawabanGabungan: Record<string, string> = {
      ...((sesi.jawaban_peserta as Record<string, string>) ?? {}),
      ...(body.jawaban_peserta_lokal ?? {}),
    };

    const hasilKalkulasi = hitungSkorAkhirUtbk(petaSoalPrivat, jawabanGabungan);

    const statusSubtesBaru = {
      ...((sesi.status_subtes as Record<string, string>) ?? {}),
      "7": "selesai",
    };

    await supabase
      .from("sesi_ujian")
      .update({
        status_ujian: "selesai",
        status_subtes: statusSubtesBaru,
        jawaban_peserta: jawabanGabungan,
        waktu_mulai_subtes: null,
        diperbarui_pada: new Date().toISOString(),
      })
      .eq("id", sesiId);

    let statusSinkronSheets = false;
    if (urlAppsScript) {
      try {
        const respSheets = await fetch(urlAppsScript, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nama_lengkap: peserta?.nama_lengkap || "Peserta",
            asal_sma: peserta?.asal_sma || "-",
            paket_id: sesi.paket_id,
            skor_akhir: hasilKalkulasi.skor_akhir,
            rincian_skor: hasilKalkulasi.peta_skor_subtes,
            jumlah_benar_total: hasilKalkulasi.jumlah_benar_total,
            jumlah_keluar_tab: sesi.jumlah_keluar_tab ?? 0,
          }),
        });
        statusSinkronSheets = respSheets.ok;
      } catch {
        statusSinkronSheets = false;
      }
    }

    const { error: errorSimpanHasil } = await supabase
      .from("hasil_ujian")
      .upsert(
        {
          sesi_id: sesiId,
          peserta_id: sesi.peserta_id,
          skor_akhir: hasilKalkulasi.skor_akhir,
          rincian_skor_subtes: hasilKalkulasi.rincian_per_subtes,
          jumlah_benar_total: hasilKalkulasi.jumlah_benar_total,
          status_sinkron_sheets: statusSinkronSheets,
          selesai_pada: new Date().toISOString(),
        },
        { onConflict: "sesi_id" }
      );

    if (errorSimpanHasil) {
      return NextResponse.json(
        { pesan: "Gagal menyimpan hasil ujian ke database." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      sukses: true,
      mode_simulasi: false,
      sesi_id: sesiId,
      skor_akhir: hasilKalkulasi.skor_akhir,
      jumlah_benar_total: hasilKalkulasi.jumlah_benar_total,
      rincian_skor_subtes: hasilKalkulasi.rincian_per_subtes,
      status_sinkron_sheets: statusSinkronSheets,
    });
  } catch {
    return NextResponse.json(
      { pesan: "Terjadi kesalahan saat menyelesaikan ujian." },
      { status: 500 }
    );
  }
}
