import { NextResponse } from "next/server";
import { buatKlienSupabaseServer } from "@/lib/supabase-server";

interface PermintaanSimpanProgres {
  sesi_id: string;
  jawaban_peserta?: Record<string, string>;
  ragu_ragu?: Record<string, boolean>;
  jumlah_keluar_tab?: number;
  aksi?:
    | "simpan"
    | "selesaikan_subtes"
    | "mulai_subtes_berikutnya"
    | "mulai_subtes_tertentu";
  subtes_tujuan?: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PermintaanSimpanProgres;
    const sesiId = body.sesi_id?.trim();
    const aksi = body.aksi || "simpan";

    if (!sesiId) {
      return NextResponse.json(
        { pesan: "ID sesi wajib disertakan." },
        { status: 400 }
      );
    }

    const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const kunciLayanan = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // Fallback aman untuk mode simulasi lokal
    if (!urlSupabase || !kunciLayanan || sesiId.startsWith("simulasi-")) {
      return NextResponse.json({
        sukses: true,
        mode_simulasi: true,
        aksi,
        waktu_mulai_subtes:
          aksi === "mulai_subtes_berikutnya" ||
          aksi === "mulai_subtes_tertentu"
            ? new Date().toISOString()
            : null,
      });
    }

    const supabase = buatKlienSupabaseServer();
    const { data: sesi, error: errorAmbil } = await supabase
      .from("sesi_ujian")
      .select(
        "id, subtes_aktif, status_subtes, jawaban_peserta, ragu_ragu, jumlah_keluar_tab, status_ujian"
      )
      .eq("id", sesiId)
      .single();

    if (errorAmbil || !sesi) {
      return NextResponse.json(
        { pesan: "Sesi ujian tidak ditemukan." },
        { status: 404 }
      );
    }

    if (sesi.status_ujian === "selesai") {
      return NextResponse.json(
        { pesan: "Ujian sudah selesai dan terkunci." },
        { status: 403 }
      );
    }

    const subtesAktif = Number(sesi.subtes_aktif);
    const statusSubtes = {
      ...(sesi.status_subtes as Record<string, string>),
    };

    const pembaruan: Record<string, unknown> = {
      diperbarui_pada: new Date().toISOString(),
    };

    if (body.jawaban_peserta !== undefined) {
      pembaruan.jawaban_peserta = {
        ...(sesi.jawaban_peserta as Record<string, string>),
        ...body.jawaban_peserta,
      };
    }

    if (body.ragu_ragu !== undefined) {
      pembaruan.ragu_ragu = {
        ...(sesi.ragu_ragu as Record<string, boolean>),
        ...body.ragu_ragu,
      };
    }

    if (typeof body.jumlah_keluar_tab === "number") {
      pembaruan.jumlah_keluar_tab = Math.max(
        sesi.jumlah_keluar_tab ?? 0,
        body.jumlah_keluar_tab
      );
    }

    let semuaSubtesSelesai = false;

    if (aksi === "selesaikan_subtes") {
      if (statusSubtes[String(subtesAktif)] === "selesai") {
        return NextResponse.json(
          { pesan: "Subtes ini sudah selesai dan terkunci." },
          { status: 409 }
        );
      }

      statusSubtes[String(subtesAktif)] = "selesai";
      pembaruan.status_subtes = statusSubtes;
      pembaruan.waktu_mulai_subtes = null;

      semuaSubtesSelesai = [1, 2, 3, 4, 5, 6, 7].every(
        (n) => statusSubtes[String(n)] === "selesai"
      );

      if (!semuaSubtesSelesai) {
        pembaruan.status_ujian = "memilih_subtes";
      }
    } else if (aksi === "mulai_subtes_tertentu") {
      const subtesTujuan = Number(body.subtes_tujuan);
      if (!subtesTujuan || subtesTujuan < 1 || subtesTujuan > 7) {
        return NextResponse.json(
          { pesan: "Nomor subtes tujuan tidak valid." },
          { status: 400 }
        );
      }

      if (statusSubtes[String(subtesTujuan)] === "selesai") {
        return NextResponse.json(
          { pesan: "Subtes ini sudah selesai dan terkunci." },
          { status: 409 }
        );
      }

      statusSubtes[String(subtesTujuan)] = "aktif";
      pembaruan.subtes_aktif = subtesTujuan;
      pembaruan.status_subtes = statusSubtes;
      pembaruan.status_ujian = "berlangsung";
      pembaruan.waktu_mulai_subtes = new Date().toISOString();
    } else if (aksi === "mulai_subtes_berikutnya") {
      const subtesBerikutnya = subtesAktif + 1;
      if (subtesBerikutnya > 7) {
        return NextResponse.json(
          { pesan: "Semua subtes telah selesai." },
          { status: 400 }
        );
      }

      if (statusSubtes[String(subtesBerikutnya)] === "selesai") {
        return NextResponse.json(
          { pesan: "Subtes berikutnya sudah pernah diselesaikan." },
          { status: 409 }
        );
      }

      statusSubtes[String(subtesBerikutnya)] = "aktif";
      pembaruan.subtes_aktif = subtesBerikutnya;
      pembaruan.status_subtes = statusSubtes;
      pembaruan.status_ujian = "berlangsung";
      pembaruan.waktu_mulai_subtes = new Date().toISOString();
    }

    const { error: errorSimpan } = await supabase
      .from("sesi_ujian")
      .update(pembaruan)
      .eq("id", sesiId);

    if (errorSimpan) {
      return NextResponse.json(
        { pesan: "Gagal menyimpan progres ujian." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      sukses: true,
      aksi,
      status_ujian: pembaruan.status_ujian ?? sesi.status_ujian,
      subtes_aktif: pembaruan.subtes_aktif ?? subtesAktif,
      semua_subtes_selesai: semuaSubtesSelesai,
      waktu_mulai_subtes: pembaruan.waktu_mulai_subtes ?? null,
    });
  } catch {
    return NextResponse.json(
      { pesan: "Terjadi kesalahan saat menyimpan progres." },
      { status: 500 }
    );
  }
}
