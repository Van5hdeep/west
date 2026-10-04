# Phase 4: App Shell & Navigation - Context

**Gathered:** 2026-10-04
**Status:** Ready for planning

<domain>
## Phase Boundary

The frame every app page lives in: sidebar (reference 3), top bar, command palette, route structure,
redirects from old routes, URL-synced filter state, and a reusable Coming-soon screen. Page contents are
Phases 5–6.

</domain>

<decisions>
## Implementation Decisions

### Routes (TanStack file routes)
- **D-01:** Pathless layout `src/routes/_app.tsx` renders `AppShell` with `<Outlet/>`. Children:
  `_app/explore.tsx` (`/explore`), `_app/saved.tsx`, `_app/settings.tsx` (+ `?tab=`), `_app/help.tsx`,
  `_app/about.tsx`, `_app/sources.tsx`, `_app/event.$eventId.tsx`, `_app/soon.$feature.tsx`,
  `_app/recent.tsx`.
- **D-02:** `/search` and `/discover` become redirect routes to `/explore` keeping `q`, `category` and other
  params. `/privacy` stays a standalone page restyled in the shell.
- **D-03:** `/` (landing) stays outside the shell.

### Sidebar menu (final)
- **D-04:**
  - **Discover**: Explore (home: trending + all), Closing soon, Trending
  - **Browse hackathons**: All hackathons, In India, Worldwide, Online, Free to enter, Themes ▸ (AI / ML,
    Web3 / Blockchain, Web & App, Cybersecurity / CTF, Data Science, Hardware / IoT / Space, Fintech,
    Social Impact, Open Innovation)
  - **Events** (all "Soon"): Conferences, Meetups, Workshops, Coding contests
  - **Library**: Saved (count badge), Recently viewed
  - **WEST**: Sources & status, Settings, Help & Support, About
  - **Footer card**: "Index status" — live open count, last crawl relative time, health dot → /sources
  - **User row**: "Guest" avatar + "Sign in" with "Soon" badge → `/soon/accounts`
- **D-05:** Browse items are links to `/explore` with search params (e.g. In India = `?region=India`);
  an item is active when its params are a subset of the current params.
- **D-06:** Collapsible to icon rail (72 px) with tooltips; state persisted (shadcn sidebar cookie/localStorage);
  `Ctrl/⌘ + B` toggles. Mobile (< 1024 px): off-canvas sheet opened from the top bar.

### Top bar
- **D-07:** 64 px: mobile menu button, page title/breadcrumb, search trigger (pill "Search hackathons…  ⌘K"),
  theme quick toggle (Night/Day), Saved shortcut with count.

### Command palette (cmdk)
- **D-08:** Opens with ⌘K / Ctrl+K or "/" ; groups: Hackathons (fuzzy over name, organizer, location,
  themes — top 8), Quick filters (In India, Free, Online, Closing this week, each theme), Pages (all routes),
  Actions (Toggle theme, Clear filters, Open saved). Enter navigates.

### URL state
- **D-09:** `useExploreSearch()` hook reads/writes `/explore` search params validated by a zod schema
  (`q, region[], fee[], themes[], mode[], date, rewards, sort, view(grid|list)`), replaces history entries for
  typing, pushes for discrete filter changes.

### Claude's Discretion
- Icons per menu item (lucide), exact breadcrumb text.

</decisions>

<canonical_refs>
## Canonical References

- `.planning/phases/04-app-shell/04-UI-SPEC.md`
- `.planning/phases/01-design-foundation/01-UI-SPEC.md`
- `.planning/research/UI-REFERENCES.md` §3
- `src/components/ui/sidebar.tsx`, `src/components/ui/command.tsx`
- `src/routes/__root.tsx`, `src/routes/search.tsx`, `src/routes/discover.tsx`
- `src/lib/filters.ts`, `src/lib/event-facets.ts`

</canonical_refs>

<code_context>
## Existing Code Insights

- `Navbar.tsx` and `Footer.tsx` are rendered per page today; the shell replaces them inside the app.
- `search.tsx` already has `validateSearch` for `q` and `category`; generalize into the zod schema.
- `saved-store.tsx` provides `savedIds` for badges.

</code_context>

<deferred>
## Deferred Ideas

- Real accounts in the user row — v2.

</deferred>

---

*Phase: 04-app-shell*
*Context gathered: 2026-10-04*
