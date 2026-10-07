import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";

import type { Opportunity } from "@/data/opportunities";
import { useAuth } from "@/lib/auth-store";
import { useFocusRefresh } from "@/lib/use-focus-refresh";
import {
  clearSyncedLocal,
  DEFAULT_ALERTS,
  readSavedLocal,
  writeSavedLocal,
} from "@/lib/user-data/local-cache";
import { planSavedMerge } from "@/lib/user-data/merge";
import { queuePreferences, syncPreferences } from "@/lib/user-data/preferences-remote";
import type { Result } from "@/lib/user-data/result";
import {
  deleteAllSaved,
  deleteSaved,
  fetchSaved,
  setStarred,
  upsertSaved,
} from "@/lib/user-data/saved-remote";
import { toSnapshot } from "@/lib/user-data/snapshot";

type SavedContextValue = {
  savedIds: string[];
  isSaved: (id: string) => boolean;
  /** Saves or unsaves. Pass the event when you have it so a small copy is kept for the account. */
  toggleSaved: (id: string, event?: Opportunity) => void;
  remove: (id: string) => void;
  /** Removes several saved ids at once (used for "Clear closed"). */
  clearIds: (ids: string[]) => void;
  clearAll: () => void;
  /** Starred events are saved events marked important. Starring an unsaved event saves it. */
  starredIds: string[];
  isStarred: (id: string) => boolean;
  toggleStarred: (id: string, event?: Opportunity) => void;
  resetAlertOffsets: () => void;
  alertOffsets: number[];
  toggleAlertOffset: (days: number) => void;
  /** True while the account copy is being loaded or merged. */
  syncing: boolean;
};

const SavedContext = createContext<SavedContextValue | null>(null);

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const { status, user } = useAuth();
  const uid = status === "signed-in" ? (user?.id ?? null) : null;

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [starredIds, setStarredIds] = useState<string[]>([]);
  const [alertOffsets, setAlertOffsets] = useState<number[]>(DEFAULT_ALERTS);
  /** Whose data the device copy is: null = guest. Only set to a user id after a successful sync. */
  const [cacheOwner, setCacheOwner] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const latest = useRef({ savedIds, starredIds, alertOffsets });
  latest.current = { savedIds, starredIds, alertOffsets };
  const uidRef = useRef<string | null>(null);
  uidRef.current = uid;
  const previousUid = useRef<string | null>(null);

  const inFlight = useRef(false);

  const runSync = useCallback(async (userId: string) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setSyncing(true);
    try {
      const [prefs, saved] = await Promise.all([syncPreferences(userId), fetchSaved()]);
      if (uidRef.current !== userId) return; // signed out or switched while loading
      if (!saved.ok) {
        console.warn("[west] couldn't load saved events:", saved.error);
        return;
      }
      // Guest data (no owner) is merged in once; an account cache is simply replaced.
      const local = readSavedLocal();
      const guest = local.owner === null ? local : { ids: [], starred: [] };
      const plan = planSavedMerge(guest, saved.data, new Date());
      if (plan.upserts.length > 0) {
        const up = await upsertSaved(userId, plan.upserts);
        if (!up.ok) {
          console.warn("[west] couldn't add your saved events to your account:", up.error);
          return;
        }
      }
      if (uidRef.current !== userId) return;
      setSavedIds(plan.ids);
      setStarredIds(plan.starred);
      if (prefs.ok) setAlertOffsets(prefs.data.alertOffsets);
      setCacheOwner(userId);
      if (plan.added > 0) {
        toast(
          `Added ${plan.added} saved ${plan.added === 1 ? "hackathon" : "hackathons"} to your account`,
        );
      }
    } finally {
      inFlight.current = false;
      setSyncing(false);
      setLoaded(true);
    }
  }, []);

  // Load on start and whenever the person signs in or out.
  useEffect(() => {
    if (status === "loading") return;
    const previous = previousUid.current;
    previousUid.current = uid;

    if (!uid) {
      if (previous) {
        // Signed out: the account's lists leave this device.
        clearSyncedLocal();
        setSavedIds([]);
        setStarredIds([]);
        setCacheOwner(null);
        setLoaded(true);
        return;
      }
      const local = readSavedLocal();
      const mine = local.owner === null ? local : { ids: [], starred: [] };
      setSavedIds(mine.ids);
      setStarredIds(mine.starred);
      setAlertOffsets(local.alerts);
      setCacheOwner(null);
      setLoaded(true);
      return;
    }

    // Signed in: show what this device has at once (the account's copy, or guest data waiting to
    // be merged), then bring it up to date. Guest data stays on screen and in storage until the
    // merge succeeds, so a failed first sync can never wipe it.
    const local = readSavedLocal();
    const usable = local.owner === uid || local.owner === null;
    setSavedIds(usable ? local.ids : []);
    setStarredIds(usable ? local.starred : []);
    setAlertOffsets(local.alerts);
    setCacheOwner(local.owner === uid ? uid : null);
    setLoaded(true);
    void runSync(uid);
  }, [status, uid, runSync]);

  useFocusRefresh(Boolean(uid), () => {
    if (uidRef.current) void runSync(uidRef.current);
  });

  // Keep this device's copy current. Held back until the first load so it can't wipe guest data.
  useEffect(() => {
    if (!loaded) return;
    writeSavedLocal({
      v: 2,
      owner: cacheOwner,
      ids: savedIds,
      starred: starredIds,
      alerts: alertOffsets,
    });
  }, [loaded, cacheOwner, savedIds, starredIds, alertOffsets]);

  /** After a failed write: tell the person and pull the truth back from the account. */
  const onWrite = useCallback(
    (result: Result<null>) => {
      if (result.ok) return;
      toast.error(
        result.error === "limit"
          ? "You can save up to 2,000 hackathons."
          : "Couldn't save that. Check your connection.",
      );
      if (uidRef.current) void runSync(uidRef.current);
    },
    [runSync],
  );

  const toggleSaved = useCallback<SavedContextValue["toggleSaved"]>(
    (id, event) => {
      const wasSaved = latest.current.savedIds.includes(id);
      setSavedIds((prev) => (wasSaved ? prev.filter((x) => x !== id) : [id, ...prev]));
      if (wasSaved) setStarredIds((prev) => prev.filter((x) => x !== id));
      const userId = uidRef.current;
      if (!userId) return;
      const now = new Date().toISOString();
      void (
        wasSaved
          ? deleteSaved(userId, [id])
          : upsertSaved(userId, [
              {
                event_id: id,
                starred: false,
                starred_at: null,
                saved_at: now,
                ...(event ? { snapshot: toSnapshot(event) } : {}),
              },
            ])
      ).then(onWrite);
    },
    [onWrite],
  );

  const toggleStarred = useCallback<SavedContextValue["toggleStarred"]>(
    (id, event) => {
      const wasStarred = latest.current.starredIds.includes(id);
      const wasSaved = latest.current.savedIds.includes(id);
      setStarredIds((prev) => (wasStarred ? prev.filter((x) => x !== id) : [id, ...prev]));
      if (!wasStarred && !wasSaved) setSavedIds((prev) => [id, ...prev]);
      const userId = uidRef.current;
      if (!userId) return;
      const now = new Date().toISOString();
      void (
        wasSaved
          ? setStarred(userId, id, !wasStarred)
          : upsertSaved(userId, [
              {
                event_id: id,
                starred: true,
                starred_at: now,
                saved_at: now,
                ...(event ? { snapshot: toSnapshot(event) } : {}),
              },
            ])
      ).then(onWrite);
    },
    [onWrite],
  );

  const clearIds = useCallback<SavedContextValue["clearIds"]>(
    (ids) => {
      setSavedIds((prev) => prev.filter((id) => !ids.includes(id)));
      setStarredIds((prev) => prev.filter((id) => !ids.includes(id)));
      if (uidRef.current && ids.length > 0) void deleteSaved(uidRef.current, ids).then(onWrite);
    },
    [onWrite],
  );

  const remove = useCallback((id: string) => clearIds([id]), [clearIds]);

  const clearAll = useCallback(() => {
    setSavedIds([]);
    setStarredIds([]);
    if (uidRef.current) void deleteAllSaved(uidRef.current).then(onWrite);
  }, [onWrite]);

  const setOffsets = useCallback((next: number[]) => {
    setAlertOffsets(next);
    if (uidRef.current) queuePreferences(uidRef.current, { alert_offsets: next });
  }, []);

  const resetAlertOffsets = useCallback(() => setOffsets(DEFAULT_ALERTS), [setOffsets]);

  const toggleAlertOffset = useCallback(
    (days: number) => {
      const prev = latest.current.alertOffsets;
      setOffsets(
        prev.includes(days)
          ? prev.filter((d) => d !== days)
          : [...prev, days].sort((a, b) => b - a),
      );
    },
    [setOffsets],
  );

  const value = useMemo<SavedContextValue>(
    () => ({
      savedIds,
      isSaved: (id) => savedIds.includes(id),
      toggleSaved,
      remove,
      clearIds,
      clearAll,
      starredIds,
      isStarred: (id) => starredIds.includes(id),
      toggleStarred,
      resetAlertOffsets,
      alertOffsets,
      toggleAlertOffset,
      syncing,
    }),
    [
      savedIds,
      starredIds,
      toggleSaved,
      toggleStarred,
      remove,
      clearIds,
      clearAll,
      resetAlertOffsets,
      alertOffsets,
      toggleAlertOffset,
      syncing,
    ],
  );

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSaved() {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error("useSaved must be used within SavedProvider");
  return ctx;
}
