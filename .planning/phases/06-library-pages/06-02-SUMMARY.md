# 06-02 Summary

Done 2026-10-04. `preferences-store.tsx` (`west.prefs`, versioned, tolerant `parsePrefs`, 5 tests) applies
`data-density`, `data-text`, `data-motion` to `<html>`; the pre-paint script reads them too, so there is no
flash. "Allow motion" ignores the OS preference (`useReducedMotionSafe` and the CSS media rule both honor it).
Large text uses `zoom` on `.west-app` because the type scale is in px. Settings has five tabs with `?tab=`
(Select on phones). Preferences defaults are written into the Explore URL once, on entry with no params.
"Landing animation: off" makes the landing static (poster, stacked scenes, no Lenis). Verified: theme Day and
compact density persisted across reload.
