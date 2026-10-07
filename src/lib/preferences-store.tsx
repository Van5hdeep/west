import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/lib/auth-store";
import { useFocusRefresh } from "@/lib/use-focus-refresh";
import { queuePreferences, syncPreferences } from "@/lib/user-data/preferences-remote";
import {
  DEFAULT_PREFS,
  PREFS_KEY,
  htmlAttributes,
  parsePrefs,
  type Prefs,
} from "@/lib/prefs-model";

// The pure model lives in prefs-model.ts (so server-free modules can use it without a cycle).
export * from "@/lib/prefs-model";

type PrefsContextValue = {
  prefs: Prefs;
  /** False until stored preferences have been read (after hydration). */
  ready: boolean;
  update: (patch: Partial<Omit<Prefs, "version" | "defaults">>) => void;
  updateDefaults: (patch: Partial<Prefs["defaults"]>) => void;
  reset: () => void;
};

const PrefsContext = createContext<PrefsContextValue | null>(null);

function readStored(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? parsePrefs(JSON.parse(raw)) : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [loaded, setLoaded] = useState(false);
  const { status, user } = useAuth();
  const uid = status === "signed-in" ? (user?.id ?? null) : null;
  /** The account's settings have been adopted: from now on edits are written back. */
  const [synced, setSynced] = useState(false);
  /** The object we just took from the account, so adopting it is not mistaken for an edit. */
  const fromAccount = useRef<Prefs | null>(null);

  useEffect(() => {
    setPrefs(readStored());
    setLoaded(true);
  }, []);

  const pull = useCallback(async (userId: string, isCancelled: () => boolean) => {
    const result = await syncPreferences(userId);
    if (isCancelled() || !result.ok) return;
    fromAccount.current = result.data.prefs;
    setPrefs(result.data.prefs);
    setSynced(true);
  }, []);

  useEffect(() => {
    if (!loaded || !uid) {
      setSynced(false);
      return;
    }
    let cancelled = false;
    void pull(uid, () => cancelled);
    return () => {
      cancelled = true;
    };
  }, [loaded, uid, pull]);

  useFocusRefresh(synced && Boolean(uid), () => {
    if (uid) void pull(uid, () => false);
  });

  useEffect(() => {
    if (!loaded) return;
    const root = document.documentElement;
    const attrs = htmlAttributes(prefs);
    root.dataset["density"] = attrs.density;
    root.dataset["text"] = attrs.text;
    if (attrs.motion) root.dataset["motion"] = attrs.motion;
    else delete root.dataset["motion"];
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      /* storage unavailable */
    }
    if (uid && synced) {
      if (fromAccount.current === prefs) fromAccount.current = null;
      else queuePreferences(uid, { prefs });
    }
  }, [prefs, loaded, uid, synced]);

  const update = useCallback<PrefsContextValue["update"]>(
    (patch) => setPrefs((prev) => parsePrefs({ ...prev, ...patch })),
    [],
  );
  const updateDefaults = useCallback<PrefsContextValue["updateDefaults"]>(
    (patch) =>
      setPrefs((prev) => parsePrefs({ ...prev, defaults: { ...prev.defaults, ...patch } })),
    [],
  );
  const reset = useCallback(() => setPrefs(DEFAULT_PREFS), []);

  const value = useMemo(
    () => ({ prefs, ready: loaded, update, updateDefaults, reset }),
    [prefs, loaded, update, updateDefaults, reset],
  );
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePreferences(): PrefsContextValue {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePreferences must be used inside <PreferencesProvider>");
  return ctx;
}
