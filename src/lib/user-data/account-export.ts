import { getSupabase, type WestSupabase } from "@/integrations/supabase/client";

import { errorCode, fail, ok, type Result } from "./result";

/** Everything the account holds, read live (RLS limits every query to the caller's own rows). */
export async function fetchAccountExport(
  client: WestSupabase | null = getSupabase(),
): Promise<Result<Record<string, unknown>>> {
  if (!client) return fail("unavailable");
  const [profile, preferences, saved, recent] = await Promise.all([
    client.from("profiles").select("*").maybeSingle(),
    client.from("user_preferences").select("*").maybeSingle(),
    client.from("saved_events").select("*").order("saved_at", { ascending: false }),
    client.from("recently_viewed").select("*").order("viewed_at", { ascending: false }),
  ]);
  const failed = [profile, preferences, saved, recent].find((r) => r.error);
  if (failed?.error) return fail(errorCode(failed.error));
  return ok({
    profile: profile.data,
    preferences: preferences.data,
    saved_events: saved.data,
    recently_viewed: recent.data,
  });
}
