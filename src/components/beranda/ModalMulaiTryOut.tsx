"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, X, ShieldCheck } from "lucide-react";

interface ModalMulaiTryOutProps {
  terbuka: boolean;
  onTutup: () => void;
  paketId?: string;
}

export function ModalMulaiTryOut({
  terbuka,
  onTutup,
  paketId = "to-1",
}: ModalMulaiTryOutProps) {
  const router = useRouter();
  const [namaLengkap, setNamaLengkap] = useState("");
  const [asalSma, setAsalSma] = useState("");
  const [kodeAkses, setKodeAkses] = useState("");
  const [tampilkanKode, setTampilkanKode] = useState(false);
  const [sedangMemuat, setSedangMemuat] = useState(false);
  const [pesanError, setPesanError] = useState<string | null>(null);

  if (!terbuka) return null;

  async function tanganiSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPesanError(null);

    const namaTrim = namaLengkap.trim();
    const smaTrim = asalSma.trim();
    const kodeTrim = kodeAkses.trim();

    if (namaTrim.length < 3) {
      setPesanError("Nama lengkap minimal 3 karakter.");
      return;
    }

    if (smaTrim.length < 3) {
      setPesanError("Asal SMA/Sederajat minimal 3 karakter.");
      return;
    }

    if (!kodeTrim) {
      setPesanError("Kode akses wajib diisi.");
      return;
    }

    setSedangMemuat(true);

    try {
      const respons = await fetch("/api/mulai-ujian", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_lengkap: namaTrim,
          asal_sma: smaTrim,
          kode_akses: kodeTrim,
          paket_id: paketId,
        }),
      });

      const data = await respons.json();

      if (!respons.ok) {
        setPesanError(data.pesan || "Gagal memulai try out. Coba lagi.");
        setSedangMemuat(false);
        return;
      }

      try {
        localStorage.setItem(
          "sesi_tryout_aktif",
          JSON.stringify({
            sesi_id: data.sesi_id,
            nama_lengkap: data.nama_lengkap,
            asal_sma: data.asal_sma,
            paket_id: data.paket_id,
            subtes_aktif: data.subtes_aktif,
          })
        );
      } catch {
        // Abaikan jika localStorage tidak tersedia
      }

      router.push(`/ujian/${data.sesi_id}`);
    } catch {
      setPesanError("Koneksi bermasalah. Periksa internet Anda lalu coba lagi.");
      setSedangMemuat(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-modal-mulai"
    >
      <div
        className="w-full max-w-md rounded-2xl border p-6 shadow-xl"
        style={{
          backgroundColor: "var(--warna-permukaan)",
          borderColor: "var(--warna-garis-batas)",
        }}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: "var(--warna-primer-lembut)",
                color: "var(--warna-primer)",
              }}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Registrasi Peserta
            </span>
            <h2
              id="judul-modal-mulai"
              className="mt-2 text-xl font-bold"
              style={{ color: "var(--warna-teks-utama)" }}
            >
              Mulai Try Out UTBK-SNBT
            </h2>
            <p
              className="mt-1 text-sm"
              style={{ color: "var(--warna-teks-sekunder)" }}
            >
              Masukkan identitas Anda. Jika sebelumnya terputus, sesi akan
              dipulihkan otomatis.
            </p>
          </div>
          <button
            type="button"
            onClick={onTutup}
            disabled={sedangMemuat}
            aria-label="Tutup modal"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors hover:bg-black/5"
            style={{
              borderColor: "var(--warna-garis-batas)",
              color: "var(--warna-teks-sekunder)",
            }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={tanganiSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="input-nama-lengkap"
              className="mb-1.5 block text-sm font-semibold"
              style={{ color: "var(--warna-teks-utama)" }}
            >
              Nama Lengkap
            </label>
            <input
              id="input-nama-lengkap"
              type="text"
              required
              minLength={3}
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              placeholder="Contoh: Siti Rahmawati"
              disabled={sedangMemuat}
              className="h-11 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors focus:border-emerald-700"
              style={{
                backgroundColor: "var(--warna-latar-utama)",
                borderColor: "var(--warna-garis-batas)",
                color: "var(--warna-teks-utama)",
              }}
            />
          </div>

          <div>
            <label
              htmlFor="input-asal-sma"
              className="mb-1.5 block text-sm font-semibold"
              style={{ color: "var(--warna-teks-utama)" }}
            >
              Asal SMA / Sederajat
            </label>
            <input
              id="input-asal-sma"
              type="text"
              required
              minLength={3}
              value={asalSma}
              onChange={(e) => setAsalSma(e.target.value)}
              placeholder="Contoh: SMAN 1 Pekanbaru"
              disabled={sedangMemuat}
              className="h-11 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors focus:border-emerald-700"
              style={{
                backgroundColor: "var(--warna-latar-utama)",
                borderColor: "var(--warna-garis-batas)",
                color: "var(--warna-teks-utama)",
              }}
            />
          </div>

          <div>
            <label
              htmlFor="input-kode-akses"
              className="mb-1.5 block text-sm font-semibold"
              style={{ color: "var(--warna-teks-utama)" }}
            >
              Kode Akses Try Out
            </label>
            <div className="relative">
              <input
                id="input-kode-akses"
                type={tampilkanKode ? "text" : "password"}
                required
                value={kodeAkses}
                onChange={(e) => setKodeAkses(e.target.value)}
                placeholder="Masukkan kode akses"
                disabled={sedangMemuat}
                className="h-11 w-full rounded-xl border pr-12 pl-3.5 text-sm outline-none transition-colors focus:border-emerald-700"
                style={{
                  backgroundColor: "var(--warna-latar-utama)",
                  borderColor: "var(--warna-garis-batas)",
                  color: "var(--warna-teks-utama)",
                }}
              />
              <button
                type="button"
                onClick={() => setTampilkanKode((prev) => !prev)}
                aria-label={
                  tampilkanKode ? "Sembunyikan kode" : "Lihat kode akses"
                }
                className="absolute top-0 right-0 flex h-11 w-11 items-center justify-center rounded-r-xl"
                style={{ color: "var(--warna-teks-sekunder)" }}
              >
                {tampilkanKode ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <p
              className="mt-1.5 text-xs"
              style={{ color: "var(--warna-teks-sekunder)" }}
            >
              Gunakan kode akses resmi dari panitia PKSE UNRI (huruf kecil,
              tanpa spasi).
            </p>
          </div>

          {pesanError && (
            <div
              role="alert"
              className="rounded-xl px-3.5 py-2.5 text-sm font-medium"
              style={{
                backgroundColor: "var(--warna-bahaya-latar)",
                color: "var(--warna-bahaya-teks)",
              }}
            >
              {pesanError}
            </div>
          )}

          <button
            type="submit"
            disabled={sedangMemuat}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition-colors disabled:opacity-60"
            style={{ backgroundColor: "var(--warna-primer)" }}
          >
            {sedangMemuat ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Memeriksa Sesi...
              </>
            ) : (
              "Masuk ke Ruang Ujian"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
