# Phase 3: Landing — Capability Showcase - Context

**Gathered:** 2026-10-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Act 2 of the landing, after the wordmark exits: a sequence of cinematic, scroll-driven sections that show
everything WEST currently does, using live data, each ending in a link into the app. Ends with a final CTA
and footer. Same Night grading and glass language as Phase 2.

</domain>

<decisions>
## Implementation Decisions

### What WEST can do today (content source of truth)
- **D-01:** Six capabilities, one section each, in this order:
  1. **Live index** — "{indexed} open hackathons, right now." Counter rolls up; last crawl time; refresh
     cadence (every 3 hours). Data: `fetchCrawlerStatus()`.
  2. **Every source** — platforms orbiting a small globe replica (Unstop, Devfolio, Devpost, MLH, lablab.ai,
     Reskilll, AngelHack, Web discovery), each with event count and health dot. Data: `fetchSources()`.
  3. **Company radar** — watched companies (NVIDIA, Google, Microsoft, AWS, Meta, …) on a radar sweep;
     "We read company event pages and the news, so launches show up." Data: static list mirrored from
     `src/server/ingestion/discovery/watchlist.ts` (names only, exported for client use).
  4. **Filters that matter** — animated filter chips (India / Outside India / Online, Free / Paid, AI / ML,
     Web3, Fintech…) snapping onto a stack of cards that reshuffles; live counts per chip from
     `searchOpportunities({ perPage: 2000 })` + `filterOpportunities`.
  5. **Closing-soon first** — horizontally scrolling (scroll-linked) rail of the 8 soonest-closing events
     with live countdowns; expired ones never appear.
  6. **One listing, every source** — two cards (e.g. Devpost + MLH) slide together and merge into one card
     showing both source badges. Uses a real merged event when available (`sources.length > 1`).
- **D-02:** Final CTA section: big display line "Find your next hackathon." + primary CTA + secondary
  "How WEST works" (→ /about).
- **D-03:** Footer: wordmark, links (Explore, Saved, Sources, Help, About, Privacy), "Data refreshed every
  3 hours", copyright.

### Cinematic motion
- **D-04:** Each section is a sticky "scene" (150–200 vh) with scroll-linked transforms; text uses
  `TextReveal`; numbers roll with `motion` springs; a faint globe silhouette persists in the background and
  rotates slowly with scroll to keep continuity with Act 1.
- **D-05:** Section 5 uses horizontal scroll driven by vertical scroll (`useTransform(p, [0,1], ["0%","-70%"])`).
- **D-06:** Reduced motion: scenes become normal stacked sections, numbers render final values, rail
  becomes a normal horizontal scroll container.

### Data loading
- **D-07:** One TanStack Query for status, one for sources, one for the full index (shared cache key with
  the app). Sections render skeleton shapes until data arrives; never block scroll.

### Claude's Discretion
- Exact scene lengths and per-scene choreography details within the UI-SPEC.

</decisions>

<canonical_refs>
## Canonical References

- `.planning/phases/03-landing-showcase/03-UI-SPEC.md`
- `.planning/phases/01-design-foundation/01-UI-SPEC.md`
- `src/lib/api.ts`, `src/lib/opportunities.ts`, `src/lib/event-facets.ts`
- `src/server/ingestion/discovery/watchlist.ts`

</canonical_refs>

<deferred>
## Deferred Ideas

- Personalized "for you" scene (needs accounts) — v2.

</deferred>

---

*Phase: 03-landing-showcase*
*Context gathered: 2026-10-04*
