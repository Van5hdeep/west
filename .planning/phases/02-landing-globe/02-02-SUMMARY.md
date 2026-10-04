# 02-02 Summary

Done 2026-10-04. `GlobeHero` (320vh wrapper, sticky stage) maps scroll progress to speed/glow/dim/sink/dolly
through the globe handle, with a decaying scroll-velocity boost; wordmark sweep/hold/exit via motion values;
chips drift out over p 0-0.2. `StarField` is deterministic (seeded). `useLenis` is landing-only and off under
reduced motion. Chips and CTAs link to `/search?category=Hackathons` until Phase 4 introduces `/explore`.
Old `west/LandingPage.tsx` and its `.landing-*` CSS were removed; `SideRays` stays while `/discover` exists.
