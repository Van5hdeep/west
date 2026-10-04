# Phase 7: Polish, Accessibility & Performance - Context

**Gathered:** 2026-10-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Audit and fix the finished redesign: accessibility (WCAG 2.2 AA), reduced motion, responsiveness,
performance budgets, removal of dead code from the old UI, and GSD's 6-pillar UI review.

</domain>

<decisions>
## Implementation Decisions

- **D-01:** Tools: axe (browser pane), Lighthouse (production build via `npm run preview`), keyboard-only
  walkthrough, manual screen-reader smoke test (NVDA on Windows).
- **D-02:** Budgets: landing LCP ≤ 2.5 s, CLS < 0.1, TBT < 200 ms (mobile emulation); app routes JS for
  /explore ≤ 250 KB gzip excluding shared vendor; globe ≥ 50 fps desktop.
- **D-03:** Delete superseded files once unused: `Navbar.tsx`, `Footer.tsx`, old `LandingPage.tsx`,
  `SideRays.*`, `FilterSidebar.tsx`, old `EventCard.tsx`, `TrendingCard.tsx`, `CategorySelector.tsx` (verify
  with grep before deleting).
- **D-04:** Fix the 8 pre-existing TypeScript errors in components touched by the redesign so `tsc --noEmit`
  is clean.
- **D-05:** UI review output: `07-UI-REVIEW.md` scoring Copywriting, Visuals, Color, Typography, Spacing,
  Experience Design (1–4 each) with top 3 fixes; all pillars must reach ≥ 3 before the milestone closes.

</decisions>

<canonical_refs>
## Canonical References

- All `*-UI-SPEC.md` files in `.planning/phases/`
- `.planning/REQUIREMENTS.md` §Quality

</canonical_refs>

---

*Phase: 07-polish*
*Context gathered: 2026-10-04*
