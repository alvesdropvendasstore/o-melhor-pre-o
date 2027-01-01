import { createClient } from "@supabase/supabase-js";

// The publishable key is intended for use in browser apps.
// Environment variables can override these defaults when configured in Lovable.
const url =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ||
  "https://uihfcvcibicfmldttity.supabase.co";

const anonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
  "sb_publishable_feCpk-Xatij3wtnsrfLaIQ_5X2G_s5U";

export const isSupabaseConfigured = Boolean(url && anonKey);
export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
