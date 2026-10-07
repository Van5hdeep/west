import { getSupabase, type WestSupabase } from "@/integrations/supabase/client";
import type { Json, SavedSnapshot } from "@/integrations/supabase/types";

import type { RemoteSavedRow, SavedUpsert } from "./merge";
import { errorCode, fail, ok, type Result } from "./result";

const CHUNK = 200;

const asSnapshot = (value: Json | null): SavedSnapshot | null =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as SavedSnapshot) : null;

export async function fetchSaved(
  client: WestSupabase | null = getSupabase(),
): Promise<Result<RemoteSavedRow[]>> {
  if (!client) return fail("unavailable");
  const { data, error } = await client
    .from("saved_events")
    .select("event_id, starred, starred_at, saved_at, snapshot")
    .order("saved_at", { ascending: false });
  if (error) return fail(errorCode(error));
  return ok(data.map((row) => ({ ...row, snapshot: asSnapshot(row.snapshot) })));
}

export async function upsertSaved(
  userId: string,
  rows: SavedUpsert[],
  client: WestSupabase | null = getSupabase(),
): Promise<Result<null>> {
  if (!client) return fail("unavailable");
  if (rows.length === 0) return ok(null);
  const payload = rows.map((row) => ({
    user_id: userId,
    event_id: row.event_id,
    starred: row.starred,
    starred_at: row.starred_at,
    saved_at: row.saved_at,
    ...(row.snapshot ? { snapshot: row.snapshot as unknown as Json } : {}),
  }));
  for (let i = 0; i < payload.length; i += 500) {
    const { error } = await client
      .from("saved_events")
      .upsert(payload.slice(i, i + 500), { onConflict: "user_id,event_id" });
    if (error) return fail(errorCode(error));
  }
  return ok(null);
}

export async function setStarred(
  userId: string,
  eventId: string,
  starred: boolean,
  client: WestSupabase | null = getSupabase(),
): Promise<Result<null>> {
  if (!client) return fail("unavailable");
  const { error } = await client
    .from("saved_events")
    .update({ starred, starred_at: starred ? new Date().toISOString() : null })
    .eq("user_id", userId)
    .eq("event_id", eventId);
  return error ? fail(errorCode(error)) : ok(null);
}

export async function deleteSaved(
  userId: string,
  eventIds: string[],
  client: WestSupabase | null = getSupabase(),
): Promise<Result<null>> {
  if (!client) return fail("unavailable");
  for (let i = 0; i < eventIds.length; i += CHUNK) {
    const { error } = await client
      .from("saved_events")
      .delete()
      .eq("user_id", userId)
      .in("event_id", eventIds.slice(i, i + CHUNK));
    if (error) return fail(errorCode(error));
  }
  return ok(null);
}

export async function deleteAllSaved(
  userId: string,
  client: WestSupabase | null = getSupabase(),
): Promise<Result<null>> {
  if (!client) return fail("unavailable");
  const { error } = await client.from("saved_events").delete().eq("user_id", userId);
  return error ? fail(errorCode(error)) : ok(null);
}
