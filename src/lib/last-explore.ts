import { useEffect, useState } from "react";

const KEY = "west.explore.last";

/** Remembers the Explore URL params so the detail page's back link restores the same view. */
export function rememberExploreSearch(search: Record<string, unknown>) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(search));
  } catch {
    /* storage unavailable */
  }
}

export function useLastExploreSearch(): Record<string, unknown> {
  const [search, setSearch] = useState<Record<string, unknown>>({});
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) setSearch(JSON.parse(raw) as Record<string, unknown>);
    } catch {
      /* storage unavailable */
    }
  }, []);
  return search;
}
