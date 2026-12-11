import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let klienSupabaseBrowser: SupabaseClient | null = null;

/**
 * Klien Supabase sisi browser menggunakan Anon Key (singleton).
 */
export function ambilKlienSupabaseBrowser(): SupabaseClient {
  if (klienSupabaseBrowser) {
    return klienSupabaseBrowser;
  }

  const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const kunciAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!urlSupabase || !kunciAnon) {
    throw new Error(
      "Variabel lingkungan NEXT_PUBLIC_SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_ANON_KEY belum diatur."
    );
  }

  klienSupabaseBrowser = createClient(urlSupabase, kunciAnon);
  return klienSupabaseBrowser;
}
