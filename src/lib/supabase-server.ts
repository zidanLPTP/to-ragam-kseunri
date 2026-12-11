import { createClient } from "@supabase/supabase-js";

/**
 * Klien Supabase sisi server menggunakan Service Role Key.
 * Hanya boleh diimpor di Route Handler atau Server Component.
 */
export function buatKlienSupabaseServer() {
  const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const kunciLayanan = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!urlSupabase || !kunciLayanan) {
    throw new Error(
      "Variabel lingkungan NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diatur."
    );
  }

  return createClient(urlSupabase, kunciLayanan, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
