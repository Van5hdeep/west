import { useCallback, useEffect, useState } from "react";

import { RECENT_KEY } from "@/lib/storage-keys";
import { readRecentLocal } from "@/lib/user-data/local-cache";
import {
  clearRecentRemote,
  RECENT_CHANGED,
  touchRecentRemote,
} from "@/lib/user-data/recent-remote";

const LIMIT = 20;

const changed = () => window.dispatchEvent(new Event(RECENT_CHANGED));

/**
 * Records an event id as the most recently viewed (deduplicated, newest first, capped at 20).
 * Signed-in people also get it saved to their account.
 */
export function recordRecent(id: string) {
  try {
    const next = [id, ...readRecentLocal().ids.filter((existing) => existing !== id)].slice(
      0,
      LIMIT,
    );
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
  void touchRecentRemote(id).catch(() => undefined);
}

export function clearRecent() {
  try {
    localStorage.removeItem(RECENT_KEY);
  } catch {
    /* storage unavailable */
  }
  void clearRecentRemote().catch(() => undefined);
  changed();
}

/** Recently viewed event ids, read after mount so server and client markup agree. */
export function useRecent() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const read = () => setIds(readRecentLocal().ids);
    read();
    window.addEventListener(RECENT_CHANGED, read);
    return () => window.removeEventListener(RECENT_CHANGED, read);
  }, []);
  const clear = useCallback(() => {
    clearRecent();
    setIds([]);
  }, []);
  return { ids, clear };
}
