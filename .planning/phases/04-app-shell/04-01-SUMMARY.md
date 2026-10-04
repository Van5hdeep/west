# 04-01 Summary

Done 2026-10-04. Pathless `_app` layout renders `AppShell` (shadcn sidebar at 264/72 px, top bar, palette);
`nav-config.ts` is the single menu definition with the active-state rule from D-05. Existing pages moved
under `_app/` (explore = the old search page driven by URL state, saved, sources, about, privacy, event);
`/search` and `/discover` redirect to `/explore` with parsed, compacted params. New: `/recent` (+
`recent-store`, recorded on event view), `/soon/$feature`, stub `/settings` and `/help` (Phase 6 fills them).
Navbar and Footer deleted. Deviations: mobile breakpoint stays at the shadcn default of 768 px (the sidebar's
CSS is built on `md:`), not 1024.
