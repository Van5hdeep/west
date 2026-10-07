import { RECENT_KEY, RECENT_OWNER_KEY, SAVED_KEY } from "@/lib/storage-keys";

export const DEFAULT_ALERTS = [7, 1];

/**
 * What `west.saved` holds. `owner` says whose data it is: null means guest data (the only data
 * that is merged into an account on first sign-in); a user id means a cache of that account.
 */
export type SavedLocal = {
  v: 2;
  owner: string | null;
  ids: string[];
  starred: string[];
  alerts: number[];
};

const uniqueStrings = (value: unknown): string[] =>
  Array.isArray(value)
    ? [...new Set(value.filter((item): item is string => typeof item === "string"))]
    : [];

/** Accepts the v1 shape `{ ids, alerts }` as well as v2; anything unreadable becomes empty. */
export function parseSavedLocal(raw: unknown): SavedLocal {
  const input = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const ids = uniqueStrings(input["ids"]);
  // A star only makes sense on a saved event.
  const starred = uniqueStrings(input["starred"]).filter((id) => ids.includes(id));
  const alerts = Array.isArray(input["alerts"])
    ? [
        ...new Set(
          input["alerts"].filter(
            (n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 60,
          ),
        ),
      ].sort((a, b) => b - a)
    : DEFAULT_ALERTS;
  const owner = typeof input["owner"] === "string" && input["owner"] ? input["owner"] : null;
  return { v: 2, owner, ids, starred, alerts };
}

export function readSavedLocal(): SavedLocal {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return parseSavedLocal(raw ? JSON.parse(raw) : null);
  } catch {
    return parseSavedLocal(null);
  }
}

export function writeSavedLocal(value: SavedLocal) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

export function readRecentLocal(): { ids: string[]; owner: string | null } {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    const owner = localStorage.getItem(RECENT_OWNER_KEY);
    return { ids: uniqueStrings(parsed), owner: owner || null };
  } catch {
    return { ids: [], owner: null };
  }
}

export function writeRecentLocal(ids: string[], owner: string | null) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(ids));
    if (owner) localStorage.setItem(RECENT_OWNER_KEY, owner);
    else localStorage.removeItem(RECENT_OWNER_KEY);
  } catch {
    /* storage unavailable */
  }
}

/** Sign-out: the saved and recent lists belong to the account, so they leave this device. */
export function clearSyncedLocal() {
  try {
    localStorage.removeItem(SAVED_KEY);
    localStorage.removeItem(RECENT_KEY);
    localStorage.removeItem(RECENT_OWNER_KEY);
  } catch {
    /* storage unavailable */
  }
}
