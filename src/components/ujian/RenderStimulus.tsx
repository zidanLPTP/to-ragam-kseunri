export interface StimulusObjek {
  instruksi?: string | null;
  paragraf?: string | string[] | null;
  tabel?: string | null;
  gambar?: string | null;
}

export type TipeStimulus = string | StimulusObjek | null | undefined;

interface RenderStimulusProps {
  stimulus: TipeStimulus;
  nomorSoal: number;
}

export function RenderStimulus({ stimulus, nomorSoal }: RenderStimulusProps) {
  if (!stimulus) return null;

  if (typeof stimulus === "string") {
    return (
      <div
        className="teks-wacana-utbk mb-5 whitespace-pre-line rounded-xl border p-4"
        style={{
          backgroundColor: "var(--warna-latar-utama)",
          borderColor: "var(--warna-garis-batas)",
        }}
      >
        {stimulus}
      </div>
    );
  }

  const daftarParagraf = Array.isArray(stimulus.paragraf)
    ? stimulus.paragraf
    : stimulus.paragraf
      ? [stimulus.paragraf]
      : [];

  return (
    <div
      className="teks-wacana-utbk mb-5 space-y-3 rounded-xl border p-4"
      style={{
        backgroundColor: "var(--warna-latar-utama)",
        borderColor: "var(--warna-garis-batas)",
      }}
    >
      {stimulus.instruksi && (
        <p
          className="text-sm font-semibold"
          style={{ color: "var(--warna-teks-sekunder)" }}
        >
          {stimulus.instruksi}
        </p>
      )}

      {daftarParagraf.map((teks, idx) => (
        <p key={idx} className="whitespace-pre-line">
          {teks}
        </p>
      ))}

      {stimulus.gambar && (
        <div
          className="overflow-hidden rounded-xl border p-2"
          style={{ borderColor: "var(--warna-garis-batas)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={stimulus.gambar}
            alt={`Stimulus soal nomor ${nomorSoal}`}
            className="mx-auto max-h-80 w-auto object-contain"
          />
        </div>
      )}

      {stimulus.tabel && (
        <div
          className="overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: stimulus.tabel }}
        />
      )}
    </div>
  );
}
