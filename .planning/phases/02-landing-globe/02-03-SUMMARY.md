# 02-03 Summary

Done 2026-10-04. Poster `public/globe/poster.webp` (1600x900, 102 KB) is captured at `INITIAL_ROTATION` and is
the `fetchpriority=high` LCP image; `GlobeCanvas` is `lazy()`-loaded after `requestIdleCallback`. Reduced
motion (OS or `data-motion="reduce"`), no WebGL2 or context loss fall back to the poster with the wordmark
fully shown and a 100svh hero. `LandingNav` is transparent, turns glass after 40 px, has a sheet menu on mobile.
Not yet measured: Lighthouse LCP (Phase 7).
