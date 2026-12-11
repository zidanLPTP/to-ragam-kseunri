import { Suspense } from "react";
import { redirect } from "next/navigation";
import { buatKlienSupabaseServer } from "@/lib/supabase-server";
import {
  KartuRaporUtbk,
  type DataRaporUtbk,
} from "@/components/hasil/KartuRaporUtbk";
import type { KodeSubtes, RincianSkorSubtes } from "@/lib/kalkulator-skor-utbk";

async function KontenHasil({
  params,
}: {
  params: Promise<{ sesiId: string }>;
}) {
  const { sesiId } = await params;
  const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const kunciLayanan = process.env.SUPABASE_SERVICE_ROLE_KEY;

  let dataAwal: DataRaporUtbk | null = null;

  if (urlSupabase && kunciLayanan && !sesiId.startsWith("simulasi-")) {
    const supabase = buatKlienSupabaseServer();
    const { data: sesi } = await supabase
      .from("sesi_ujian")
      .select("id, paket_id, status_ujian, peserta_id")
      .eq("id", sesiId)
      .single();

    if (!sesi) {
      redirect("/");
    }

    if (sesi.status_ujian !== "selesai") {
      redirect(`/ujian/${sesiId}`);
    }

    const { data: hasil } = await supabase
      .from("hasil_ujian")
      .select(
        "skor_akhir, rincian_skor_subtes, jumlah_benar_total, status_sinkron_sheets"
      )
      .eq("sesi_id", sesiId)
      .single();

    const { data: peserta } = await supabase
      .from("peserta")
      .select("nama_lengkap, asal_sma")
      .eq("id", sesi.peserta_id)
      .single();

    if (hasil) {
      dataAwal = {
        sesi_id: sesiId,
        nama_lengkap: peserta?.nama_lengkap || "Peserta",
        asal_sma: peserta?.asal_sma || "-",
        paket_id: sesi.paket_id,
        skor_akhir: Number(hasil.skor_akhir),
        jumlah_benar_total: hasil.jumlah_benar_total,
        rincian_skor_subtes: hasil.rincian_skor_subtes as Record<
          KodeSubtes,
          RincianSkorSubtes
        >,
        status_sinkron_sheets: Boolean(hasil.status_sinkron_sheets),
      };
    }
  }

  return <KartuRaporUtbk sesiId={sesiId} dataAwal={dataAwal} />;
}

export default function HalamanHasil({
  params,
}: {
  params: Promise<{ sesiId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center p-6 text-sm font-medium">
          Memuat rapor hasil UTBK...
        </div>
      }
    >
      <KontenHasil params={params} />
    </Suspense>
  );
}
