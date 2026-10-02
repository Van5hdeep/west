import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "west.saved";

type SavedContextValue = {
  savedIds: string[];
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
  remove: (id: string) => void;
  alertOffsets: number[];
  toggleAlertOffset: (days: number) => void;
};

const SavedContext = createContext<SavedContextValue | null>(null);

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [alertOffsets, setAlertOffsets] = useState<number[]>([7, 1]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { ids?: string[]; alerts?: number[] };
        if (parsed.ids) setSavedIds(parsed.ids);
        if (parsed.alerts) setAlertOffsets(parsed.alerts);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ids: savedIds, alerts: alertOffsets }));
    } catch {
      /* ignore */
    }
  }, [savedIds, alertOffsets]);

  const toggleSaved = useCallback((id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  }, []);

  const remove = useCallback((id: string) => {
    setSavedIds((prev) => prev.filter((x) => x !== id));
  }, []);

  const toggleAlertOffset = useCallback((days: number) => {
    setAlertOffsets((prev) =>
      prev.includes(days) ? prev.filter((d) => d !== days) : [...prev, days].sort((a, b) => b - a),
    );
  }, []);

  const value = useMemo(
    () => ({
      savedIds,
      isSaved: (id: string) => savedIds.includes(id),
      toggleSaved,
      remove,
      alertOffsets,
      toggleAlertOffset,
    }),
    [savedIds, toggleSaved, remove, alertOffsets, toggleAlertOffset],
  );

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSaved() {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error("useSaved must be used within SavedProvider");
  return ctx;
}
