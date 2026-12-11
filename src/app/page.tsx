import manifestPaket from "@/data/publik/manifest-to-1-publik.json";
import {
  KontainerBeranda,
  type ManifestPaketPublik,
} from "@/components/beranda/KontainerBeranda";

export default function HalamanBeranda() {
  return <KontainerBeranda manifest={manifestPaket as ManifestPaketPublik} />;
}
