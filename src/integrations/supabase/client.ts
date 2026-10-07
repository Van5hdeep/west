import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./types";

export type WestSupabase = SupabaseClient<Database>;

// `import.meta.env` is undefined when the pure modules run under `tsx --test`.
const env = (import.meta as { env?: ImportMetaEnv }).env;
const url = env?.VITE_SUPABASE_URL?.trim() ?? "";
const key = env?.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";

/** False when .env.local is missing: WEST then runs exactly as a guest-only app. */
export const isSupabaseConfigured = url !== "" && key !== "";

let client: WestSupabase | null = null;

/**
 * The one shared browser client (PKCE, cookie session), or null on the server and when Supabase
 * is not configured. Every module goes through this; nothing else imports @supabase/ssr.
 */
export function getSupabase(): WestSupabase | null {
  if (typeof window === "undefined" || !isSupabaseConfigured) return null;
  client ??= createBrowserClient<Database>(url, key);
  return client;
}
