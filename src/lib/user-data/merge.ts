import type { SavedSnapshot } from "@/integrations/supabase/types";
import type { Prefs } from "@/lib/prefs-model";
import type { ThemePreference } from "@/lib/theme";

/**
 * First sign-in on a device: what to write to the account and what the device should show.
 * Pure on purpose (no storage, no network) so the rules are easy to test. Nothing is ever
 * removed from either side.
 */

export type RemoteSavedRow = {
  event_id: string;
  starred: boolean;
  starred_at: string | null;
  saved_at: string;
  snapshot: SavedSnapshot | null;
};

export type SavedUpsert = {
  event_id: string;
  starred: boolean;
  starred_at: string | null;
  saved_at: string;
  snapshot?: SavedSnapshot | null;
};

const iso = (ms: number) => new Date(ms).toISOString();
const time = (value: string) => Date.parse(value) || 0;

/**
 * Saved: union by event id. A guest's saves have no timestamps, so they get "now" minus their
 * position (newest first stays newest first). A star on either side wins.
 */
export function planSavedMerge(
  guest: { ids: string[]; starred: string[] },
  remote: RemoteSavedRow[],
  now: Date,
): { upserts: SavedUpsert[]; ids: string[]; starred: string[]; added: number } {
  const nowMs = now.getTime();
  const entries = new Map<string, { savedAt: number; starred: boolean }>();
  for (const row of remote) {
    entries.set(row.event_id, { savedAt: time(row.saved_at), starred: row.starred });
  }

  const guestStars = new Set(guest.starred);
  const upserts: SavedUpsert[] = [];
  let added = 0;

  guest.ids.forEach((id, index) => {
    const existing = entries.get(id);
    const starred = guestStars.has(id);
    if (!existing) {
      const savedAt = nowMs - index * 1000;
      entries.set(id, { savedAt, starred });
      upserts.push({
        event_id: id,
        starred,
        starred_at: starred ? iso(nowMs) : null,
        saved_at: iso(savedAt),
      });
      added += 1;
    } else if (starred && !existing.starred) {
      existing.starred = true;
      upserts.push({
        event_id: id,
        starred: true,
        starred_at: iso(nowMs),
        saved_at: iso(existing.savedAt),
      });
    }
  });

  const sorted = [...entries].sort((a, b) => b[1].savedAt - a[1].savedAt);
  return {
    upserts,
    ids: sorted.map(([id]) => id),
    starred: sorted.filter(([, entry]) => entry.starred).map(([id]) => id),
    added,
  };
}

/** Recently viewed: union, newest view per event, newest `limit` kept. */
export function planRecentMerge(
  guest: string[],
  remote: { event_id: string; viewed_at: string }[],
  now: Date,
  limit = 20,
): { upserts: { event_id: string; viewed_at: string }[]; ids: string[] } {
  const nowMs = now.getTime();
  const entries = new Map<string, { at: number; fromGuest: boolean }>();
  for (const row of remote)
    entries.set(row.event_id, { at: time(row.viewed_at), fromGuest: false });
  guest.forEach((id, index) => {
    if (!entries.has(id)) entries.set(id, { at: nowMs - index * 1000, fromGuest: true });
  });

  const kept = [...entries].sort((a, b) => b[1].at - a[1].at).slice(0, limit);
  return {
    ids: kept.map(([id]) => id),
    upserts: kept
      .filter(([, entry]) => entry.fromGuest)
      .map(([id, entry]) => ({ event_id: id, viewed_at: iso(entry.at) })),
  };
}

export type PrefsSnapshot = { theme: ThemePreference; prefs: Prefs; alertOffsets: number[] };

/**
 * Settings: an account whose preferences were never saved (`prefs` still `{}`) adopts this
 * device's settings; otherwise the account wins and overwrites this device.
 */
export function planPrefsMerge(
  remote: PrefsSnapshot & { isEmpty: boolean },
  local: PrefsSnapshot,
): { final: PrefsSnapshot; upload: boolean } {
  if (remote.isEmpty) return { final: local, upload: true };
  const { isEmpty: _isEmpty, ...final } = remote;
  return { final, upload: false };
}
