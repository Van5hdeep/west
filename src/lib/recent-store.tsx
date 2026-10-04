import { useCallback, useEffect, useState } from "react";

const KEY = "west.recent";
const LIMIT = 20;

function read(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

/** Records an event id as the most recently viewed (deduplicated, newest first, capped at 20). */
export function recordRecent(id: string) {
  try {
    const next = [id, ...read().filter((existing) => existing !== id)].slice(0, LIMIT);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
}

export function clearRecent() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}

/** Recently viewed event ids, read after mount so server and client markup agree. */
export function useRecent() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => setIds(read()), []);
  const clear = useCallback(() => {
    clearRecent();
    setIds([]);
  }, []);
  return { ids, clear };
}
