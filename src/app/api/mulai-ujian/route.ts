import { NextResponse } from "next/server";
import { buatKlienSupabaseServer } from "@/lib/supabase-server";

interface PermintaanMulaiUjian {
  nama_lengkap?: string;
  asal_sma?: string;
  kode_akses?: string;
  paket_id?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PermintaanMulaiUjian;
    const namaLengkap = body.nama_lengkap?.trim() ?? "";
    const asalSma = body.asal_sma?.trim() ?? "";
    const kodeAkses = body.kode_akses?.trim() ?? "";
    const paketId = body.paket_id?.trim() || "to-1";

    if (namaLengkap.length < 3) {
      return NextResponse.json(
        { pesan: "Nama lengkap wajib diisi minimal 3 karakter." },
        { status: 400 }
      );
    }

    if (asalSma.length < 3) {
      return NextResponse.json(
        { pesan: "Asal SMA/Sederajat wajib diisi minimal 3 karakter." },
        { status: 400 }
      );
    }

    const kodeAksesResmi = process.env.KODE_AKSES_TRYOUT || "to-ragam";
    if (kodeAkses !== kodeAksesResmi) {
      return NextResponse.json(
        { pesan: "Kode akses try out tidak valid. Silakan periksa kembali." },
        { status: 401 }
      );
    }

    const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const kunciLayanan = process.env.SUPABASE_SERVICE_ROLE_KEY;

    // Fallback aman apabila kredensial Supabase belum dikonfigurasi
    if (!urlSupabase || !kunciLayanan) {
      const sesiIdSimulasi = `simulasi-${paketId}-${Date.now()}`;
      return NextResponse.json({
        dipulihkan: false,
        mode_simulasi: true,
        sesi_id: sesiIdSimulasi,
        subtes_aktif: 1,
        nama_lengkap: namaLengkap,
        asal_sma: asalSma,
        paket_id: paketId,
      });
    }

    const supabase = buatKlienSupabaseServer();

    // Cari peserta dengan nama_lengkap dan asal_sma yang sama (case-insensitive)
    const { data: daftarPeserta, error: errorCariPeserta } = await supabase
      .from("peserta")
      .select("id, nama_lengkap, asal_sma")
      .ilike("nama_lengkap", namaLengkap)
      .ilike("asal_sma", asalSma)
      .limit(1);

    if (errorCariPeserta) {
      return NextResponse.json(
        { pesan: "Gagal memeriksa data peserta di server." },
        { status: 500 }
      );
    }

    let pesertaId: string | null = null;

    if (daftarPeserta && daftarPeserta.length > 0) {
      pesertaId = daftarPeserta[0].id;

      // Cek sesi ujian terbaru milik peserta (baik yang berlangsung maupun sudah selesai)
      const { data: sesiTerbaru, error: errorCariSesi } = await supabase
        .from("sesi_ujian")
        .select("id, subtes_aktif, paket_id, status_ujian")
        .eq("peserta_id", pesertaId)
        .order("diperbarui_pada", { ascending: false })
        .limit(1);

      if (errorCariSesi) {
        return NextResponse.json(
          { pesan: "Gagal memeriksa sesi ujian sebelumnya." },
          { status: 500 }
        );
      }

      if (sesiTerbaru && sesiTerbaru.length > 0) {
        const sesi = sesiTerbaru[0];
        return NextResponse.json({
          dipulihkan: true,
          sudah_selesai: sesi.status_ujian === "selesai",
          mode_simulasi: false,
          sesi_id: sesi.id,
          subtes_aktif: sesi.subtes_aktif,
          nama_lengkap: daftarPeserta[0].nama_lengkap,
          asal_sma: daftarPeserta[0].asal_sma,
          paket_id: sesi.paket_id,
        });
      }
    }

    // Buat peserta baru jika belum ada
    if (!pesertaId) {
      const { data: pesertaBaru, error: errorBuatPeserta } = await supabase
        .from("peserta")
        .insert({
          nama_lengkap: namaLengkap,
          asal_sma: asalSma,
          kode_akses: kodeAkses,
        })
        .select("id")
        .single();

      if (errorBuatPeserta || !pesertaBaru) {
        return NextResponse.json(
          { pesan: "Gagal mendaftarkan data peserta baru." },
          { status: 500 }
        );
      }

      pesertaId = pesertaBaru.id;
    }

    // Buat sesi ujian baru (awal: peserta memilih subtes)
    const { data: sesiBaru, error: errorBuatSesi } = await supabase
      .from("sesi_ujian")
      .insert({
        peserta_id: pesertaId,
        paket_id: paketId,
        subtes_aktif: 1,
        status_subtes: {
          "1": "belum",
          "2": "belum",
          "3": "belum",
          "4": "belum",
          "5": "belum",
          "6": "belum",
          "7": "belum",
        },
        status_ujian: "memilih_subtes",
        waktu_mulai_subtes: null,
      })
      .select("id, subtes_aktif, paket_id")
      .single();

    if (errorBuatSesi || !sesiBaru) {
      return NextResponse.json(
        { pesan: "Gagal membuat sesi ujian baru." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      dipulihkan: false,
      mode_simulasi: false,
      sesi_id: sesiBaru.id,
      subtes_aktif: sesiBaru.subtes_aktif,
      nama_lengkap: namaLengkap,
      asal_sma: asalSma,
      paket_id: sesiBaru.paket_id,
    });
  } catch {
    return NextResponse.json(
      { pesan: "Terjadi kesalahan saat memproses permintaan mulai ujian." },
      { status: 500 }
    );
  }
}
