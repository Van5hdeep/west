import { getSupabase, type WestSupabase } from "@/integrations/supabase/client";

import { readRecentLocal, writeRecentLocal } from "./local-cache";
import { planRecentMerge } from "./merge";
import { errorCode, fail, ok, type Result } from "./result";

export const RECENT_CHANGED = "west:recent-changed";
const emitChanged = () => {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(RECENT_CHANGED));
};

/**
 * Brings the recently-viewed list in line with the account. Only guest data (no owner) is merged
 * in; a list already owned by this account is replaced by the account's copy, so a deletion made
 * on another device is never undone by this one.
 */
export async function syncRecent(
  userId: string,
  client: WestSupabase | null = getSupabase(),
): Promise<Result<string[]>> {
  if (!client) return fail("unavailable");
  const { data, error } = await client
    .from("recently_viewed")
    .select("event_id, viewed_at")
    .order("viewed_at", { ascending: false })
    .limit(20);
  if (error) return fail(errorCode(error));

  const local = readRecentLocal();
  const plan = planRecentMerge(local.owner === null ? local.ids : [], data, new Date());
  if (plan.upserts.length > 0) {
    const { error: upsertError } = await client.from("recently_viewed").upsert(
      plan.upserts.map((row) => ({ user_id: userId, ...row })),
      { onConflict: "user_id,event_id" },
    );
    if (upsertError) return fail(errorCode(upsertError));
  }
  writeRecentLocal(plan.ids, userId);
  emitChanged();
  return ok(plan.ids);
}

/** Records a view for the signed-in person (no-op for guests). Fire and forget. */
export async function touchRecentRemote(eventId: string): Promise<void> {
  const client = getSupabase();
  if (!client) return;
  const { data } = await client.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return;
  await client
    .from("recently_viewed")
    .upsert(
      { user_id: userId, event_id: eventId, viewed_at: new Date().toISOString() },
      { onConflict: "user_id,event_id" },
    );
}

export async function clearRecentRemote(): Promise<void> {
  const client = getSupabase();
  if (!client) return;
  const { data } = await client.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return;
  await client.from("recently_viewed").delete().eq("user_id", userId);
}
