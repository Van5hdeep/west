# 05-01 Summary

Done 2026-10-04. `src/lib/trending.ts` implements the D-01 score (6 tests). `TrendingBanner` (embla, loop) +
`useAutoplay` (chained 3000 ms timeouts; pauses on hover, focus-within, hidden tab, drag; every slide change
restarts the delay; off under reduced motion) + `IridescentBackdrop` (seeded blobs, animated with a GPU
transform; an animated `background-position` plus `backdrop-blur` blanked the browser pane and was replaced).
Verified in the browser: advances every ~3 s, holds while hovered. The banner shows trending events within the
current filtered view and is hidden while searching.
