import { useEffect, useRef } from "react";

/** Runs `refresh` when the tab regains focus, at most once per `throttleMs`. Off while `enabled` is false. */
export function useFocusRefresh(enabled: boolean, refresh: () => void, throttleMs = 60_000) {
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => {
    if (!enabled) return;
    let last = Date.now();
    const onFocus = () => {
      if (document.visibilityState === "hidden") return;
      if (Date.now() - last < throttleMs) return;
      last = Date.now();
      refreshRef.current();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [enabled, throttleMs]);
}
