import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

export const THEME_KEY = "west.theme";

export type ThemePreference = "night" | "day" | "system";
export type ResolvedTheme = "night" | "day";

type ThemeContextValue = {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  setPreference: (next: ThemePreference) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Inlined in <head> so the right theme is applied before first paint. */
export const THEME_INIT_SCRIPT = `(function(){var r=document.documentElement;try{var p=localStorage.getItem("${THEME_KEY}");if(p!=="day"&&p!=="system")p="night";var d=p==="night"||(p==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){r.classList.add("dark");}try{var q=JSON.parse(localStorage.getItem("west.prefs")||"{}");if(q.density==="compact")r.dataset.density="compact";if(q.textSize==="large")r.dataset.text="large";if(q.motion==="reduce"||q.motion==="allow")r.dataset.motion=q.motion;}catch(e){}})();`;

function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "day" || stored === "system" || stored === "night") return stored;
  } catch {
    /* storage unavailable */
  }
  return "night";
}

function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function resolve(preference: ThemePreference): ResolvedTheme {
  if (preference === "system") return systemPrefersDark() ? "night" : "day";
  return preference;
}

function applyTheme(resolved: ResolvedTheme) {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "night");
  root.style.colorScheme = resolved === "night" ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // SSR and first client render both assume Night (the inline script already set the real class).
  const [preference, setPreferenceState] = useState<ThemePreference>("night");
  const [resolved, setResolved] = useState<ResolvedTheme>("night");

  useEffect(() => {
    const stored = readPreference();
    setPreferenceState(stored);
    setResolved(resolve(stored));
  }, []);

  useEffect(() => {
    if (preference !== "system") return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const next: ResolvedTheme = query.matches ? "night" : "day";
      setResolved(next);
      applyTheme(next);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [preference]);

  const setPreference = useCallback((next: ThemePreference) => {
    const nextResolved = resolve(next);
    setPreferenceState(next);
    setResolved(nextResolved);
    applyTheme(nextResolved);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const toggle = useCallback(() => {
    setPreference(resolved === "night" ? "day" : "night");
  }, [resolved, setPreference]);

  const value = useMemo(
    () => ({ preference, resolved, setPreference, toggle }),
    [preference, resolved, setPreference, toggle],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
