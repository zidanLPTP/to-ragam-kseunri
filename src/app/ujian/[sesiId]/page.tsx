import { Suspense } from "react";
import { RuangUjianClient } from "@/components/ujian/RuangUjianClient";

async function KontenRuangUjian({
  params,
}: {
  params: Promise<{ sesiId: string }>;
}) {
  const { sesiId } = await params;
  return <RuangUjianClient sesiId={sesiId} />;
}

export default function HalamanRuangUjian({
  params,
}: {
  params: Promise<{ sesiId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center p-6 text-sm font-medium">
          Memuat ruang ujian...
        </div>
      }
    >
      <KontenRuangUjian params={params} />
    </Suspense>
  );
}
