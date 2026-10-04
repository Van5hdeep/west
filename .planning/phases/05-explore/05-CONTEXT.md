# Phase 5: Explore — Trending Banner & Listing - Context

**Gathered:** 2026-10-04
**Status:** Ready for planning

<domain>
## Phase Boundary

The main app page `/explore`: a trending banner that slides every 3 seconds, then the complete, filterable,
sortable list of hackathons; the redesigned event card; and the redesigned event detail page.

</domain>

<decisions>
## Implementation Decisions

### Trending banner (user: "sliding banner sliding every 3 seconds showing trending events")
- **D-01:** No popularity data exists, so **trending score** (computed client-side, `src/lib/trending.ts`):
  - closes within 21 days: +3 (within 7 days: +1 more)
  - prize: +log10(prizeValueUsd + 1)
  - official company page or watched company organizer: +2
  - listed on ≥ 2 platforms (`sources.length > 1`): +2
  - has registration deadline and description: +0.5
  - excludes expired; ties → closing soonest. Top 8 become slides.
- **D-02:** embla carousel, loop, 3000 ms autoplay via a hook; pauses on hover, keyboard focus inside,
  `document.hidden`, and while dragging; resumes 3 s after interaction. Reduced motion → no autoplay,
  manual arrows/dots only.
- **D-03:** Slide (reference 4): full-width 320 px (desktop) / 420 px (mobile) card, animated iridescent
  mesh gradient background (CSS, seeded by event id so each slide differs), eyebrow "Trending · {source}",
  title (Unbounded 32–40), organizer, chips (closes in X, mode, location, prize), CTA "View event", save
  button. Progress bar under dots fills over 3 s.

### Listing
- **D-04:** Below the banner: section header "All hackathons" + live count + sort select + grid/list toggle +
  "Filters" button (opens panel). Desktop: filter panel as a right-hand collapsible column (280 px) or a
  popover sheet on < 1280 px.
- **D-05:** Default sort Closing Soon. Render 24 items, "Show more" + IntersectionObserver auto-load in
  pages of 24. Active filter chips row with "Clear all".
- **D-06:** Sidebar views (In India, Free, Online, theme…) are just URL params on this page; page title and
  description change to match (e.g. "Free to enter").
- **D-07:** Card v2: closing countdown badge (urgent ≤ 3 d, warn ≤ 10 d), title, organizer, 2-line
  description, facts row (mode · location · fee · prize), theme chips (max 2 + "+n"), source badges
  (stacked favicons when merged), actions: save, add to calendar (.ics), open. List view = compact row.
- **D-08:** States: skeleton cards (6) while loading; empty state with suggestions to remove the last filter;
  error state with retry.

### Event detail
- **D-09:** Hero band with iridescent gradient (reference 4), title, organizer, countdown blocks
  (Days/Hours/Min) to closing, primary "Register on {source}" (external), save, add to calendar, share
  (Web Share API → fallback copy link). Key-facts chips row (location, mode, fee, prize, dates). Sections:
  About, Themes & tech, Eligibility, All sources (each link with official badge), Similar hackathons (same
  theme, closing soon, 3 cards).
- **D-10:** `.ics` generation in `src/lib/calendar.ts` (RFC 5545: VEVENT for registration deadline as an
  all-day event + optional event dates; UID = event id@west; escape commas/semicolons; CRLF line endings).

### Claude's Discretion
- Gradient seeding algorithm, exact card density in list view.

</decisions>

<canonical_refs>
## Canonical References

- `.planning/phases/05-explore/05-UI-SPEC.md`
- `.planning/research/UI-REFERENCES.md` §4
- `src/lib/opportunities.ts` (`filterOpportunities`, `prizeValueUsd`), `src/lib/event-facets.ts`
- `src/components/west/EventCard.tsx`, `FilterSidebar.tsx`, `src/routes/event.$eventId.tsx`
- `src/lib/explore-search.ts` (Phase 4)

</canonical_refs>

<deferred>
## Deferred Ideas

- Real popularity (views/saves across users) for trending — needs backend storage (v2).

</deferred>

---

*Phase: 05-explore*
*Context gathered: 2026-10-04*
