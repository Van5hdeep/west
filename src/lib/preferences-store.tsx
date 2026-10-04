import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { SORT_OPTIONS, type SortOption } from "@/data/opportunities";
import { HACKATHON_THEMES, LOCATION_SCOPES } from "@/lib/event-facets";

export const PREFS_KEY = "west.prefs";
const VERSION = 1;

export type Density = "comfortable" | "compact";
export type TextSize = "default" | "large";
/** "system" follows the OS, "reduce" always reduces, "allow" ignores the OS preference. */
export type MotionPref = "system" | "reduce" | "allow";
export type RegionDefault = "Any" | (typeof LOCATION_SCOPES)[number];

export type Prefs = {
  version: typeof VERSION;
  density: Density;
  textSize: TextSize;
  motion: MotionPref;
  landingAnimation: boolean;
  defaults: {
    region: RegionDefault;
    sort: SortOption;
    themes: string[];
    view: "grid" | "list";
  };
};

export const DEFAULT_PREFS: Prefs = {
  version: VERSION,
  density: "comfortable",
  textSize: "default",
  motion: "system",
  landingAnimation: true,
  defaults: { region: "Any", sort: "Closing Soon", themes: [], view: "grid" },
};

const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;

/**
 * Reads whatever is in storage and returns a complete, valid preferences object: unknown or
 * invalid values fall back to the defaults, and a missing version (older data) is accepted.
 */
export function parsePrefs(raw: unknown): Prefs {
  const input = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const defaults =
    input["defaults"] && typeof input["defaults"] === "object"
      ? (input["defaults"] as Record<string, unknown>)
      : {};
  const themes = Array.isArray(defaults["themes"])
    ? [
        ...new Set(
          defaults["themes"].filter((t): t is string =>
            (HACKATHON_THEMES as readonly string[]).includes(t as string),
          ),
        ),
      ]
    : [];

  return {
    version: VERSION,
    density: pick(input["density"], ["comfortable", "compact"], DEFAULT_PREFS.density),
    textSize: pick(input["textSize"], ["default", "large"], DEFAULT_PREFS.textSize),
    motion: pick(input["motion"], ["system", "reduce", "allow"], DEFAULT_PREFS.motion),
    landingAnimation:
      typeof input["landingAnimation"] === "boolean"
        ? input["landingAnimation"]
        : DEFAULT_PREFS.landingAnimation,
    defaults: {
      region: pick(defaults["region"], ["Any", ...LOCATION_SCOPES], "Any"),
      sort: pick(defaults["sort"], SORT_OPTIONS, DEFAULT_PREFS.defaults.sort),
      themes,
      view: pick(defaults["view"], ["grid", "list"], "grid"),
    },
  };
}

/** The values the pre-paint script and the provider put on <html>. */
export function htmlAttributes(prefs: Prefs) {
  return {
    density: prefs.density,
    text: prefs.textSize,
    motion: prefs.motion === "system" ? null : prefs.motion,
  };
}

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

  useEffect(() => {
    setPrefs(readStored());
    setLoaded(true);
  }, []);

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
  }, [prefs, loaded]);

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
