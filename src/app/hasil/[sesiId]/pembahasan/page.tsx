import { Suspense } from "react";
import { redirect } from "next/navigation";
import { buatKlienSupabaseServer } from "@/lib/supabase-server";
import { muatSemuaSoalPrivat } from "@/lib/pemuat-soal-privat";
import { DaftarPembahasanSubtes } from "@/components/hasil/DaftarPembahasanSubtes";
import type { KodeSubtes, RincianSkorSubtes } from "@/lib/kalkulator-skor-utbk";

async function KontenPembahasan({
  params,
}: {
  params: Promise<{ sesiId: string }>;
}) {
  const { sesiId } = await params;
  const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const kunciLayanan = process.env.SUPABASE_SERVICE_ROLE_KEY;

  let jawabanServer: Record<string, string> | null = null;
  let rincianSkorServer: Record<KodeSubtes, RincianSkorSubtes> | null = null;

  if (urlSupabase && kunciLayanan && !sesiId.startsWith("simulasi-")) {
    const supabase = buatKlienSupabaseServer();
    const { data: sesi } = await supabase
      .from("sesi_ujian")
      .select("status_ujian, jawaban_peserta")
      .eq("id", sesiId)
      .single();

    if (!sesi) {
      redirect("/");
    }

    if (sesi.status_ujian !== "selesai") {
      redirect(`/ujian/${sesiId}`);
    }

    jawabanServer = (sesi.jawaban_peserta as Record<string, string>) ?? {};

    const { data: hasil } = await supabase
      .from("hasil_ujian")
      .select("rincian_skor_subtes")
      .eq("sesi_id", sesiId)
      .single();

    if (hasil) {
      rincianSkorServer = hasil.rincian_skor_subtes as Record<
        KodeSubtes,
        RincianSkorSubtes
      >;
    }
  }

  const semuaSubtes = muatSemuaSoalPrivat();

  return (
    <DaftarPembahasanSubtes
      sesiId={sesiId}
      semuaSubtes={semuaSubtes}
      jawabanServer={jawabanServer}
      rincianSkorServer={rincianSkorServer}
    />
  );
}

export default function HalamanPembahasan({
  params,
}: {
  params: Promise<{ sesiId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center p-6 text-sm font-medium">
          Memuat pembahasan 170 soal...
        </div>
      }
    >
      <KontenPembahasan params={params} />
    </Suspense>
  );
}
