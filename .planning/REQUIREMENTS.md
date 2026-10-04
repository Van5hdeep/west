# Requirements: WEST UI/UX Redesign

**Defined:** 2026-10-04
**Core Value:** Every open hackathon that matters, ordered by when it closes, in an interface that feels
ambitious.

## v1 Requirements

### Design System (DS)

- [x] **DS-01**: New color tokens for Night (dark, default) and Day (light) themes in `src/styles.css`, replacing the current blue palette
- [x] **DS-02**: New type system: Unbounded (display), Geist (UI/body), Geist Mono (dates, counts, codes)
- [x] **DS-03**: Spacing scale on a 4 px grid and a radius/elevation scale, documented in Phase 1 UI-SPEC
- [x] **DS-04**: `<WestWordmark>` component renders `public/west-logo.png` as a mask, colorable and glow-capable, in both themes
- [x] **DS-05**: Motion primitives (`Reveal`, `Stagger`, `ParallaxLayer`, `useReducedMotionSafe`) built on `motion`
- [x] **DS-06**: Theme preference supports Night / Day / System and persists in localStorage

### Landing (LAND)

- [x] **LAND-01**: Full-viewport hero with a WebGL Earth (continents, wireframe grid, atmospheric rim glow, star field) that spins westward
- [x] **LAND-02**: Scrolling through the pinned hero accelerates the Earth's spin smoothly (scroll-velocity aware), capped for comfort
- [x] **LAND-03**: During the hero scroll the WEST wordmark reveals (mask sweep in the arrow's direction), holds, then exits
- [x] **LAND-04**: After the wordmark exits, cinematic capability sections explain what WEST does, using live data (indexed count, sources, closing-soon events)
- [x] **LAND-05**: Floating glass feature chips around the globe (reference 1) that link into the app with pre-applied filters
- [x] **LAND-06**: Static poster fallback when WebGL is unavailable or reduced motion is requested
- [x] **LAND-07**: Clear primary CTA "Explore hackathons" → `/explore`, visible in hero and at the end of the story

### App Shell (SHELL)

- [x] **SHELL-01**: Collapsible left sidebar (desktop), drawer (mobile) with sections: Discover, Browse, Library, Account & Help
- [x] **SHELL-02**: Top bar with search field that opens a ⌘K command palette (events, filters, pages)
- [x] **SHELL-03**: Sidebar items that need auth or storage show a "Soon" badge and a coming-soon screen
- [x] **SHELL-04**: `/search` and `/discover` redirect to the new routes, preserving query
- [x] **SHELL-05**: Filters and sort are synced to URL search params so any view is shareable

### Explore & Listing (LIST)

- [x] **LIST-01**: Trending banner at the top of Explore that auto-advances every 3 s, pauses on hover/focus/hidden tab, supports swipe, arrows and dots
- [x] **LIST-02**: Trending score defined from available data (closing within 21 days, prize size, official/company source, listed on multiple platforms)
- [x] **LIST-03**: Full listing of all hackathons with filters (location, fee, type, mode, date, prize) and sort, default Closing Soon
- [x] **LIST-04**: Grid / list view toggle; incremental rendering (pages of 24) for 400+ items
- [x] **LIST-05**: Redesigned event card: closing countdown, fee, mode, location, prize, sources, save, add-to-calendar
- [x] **LIST-06**: Redesigned event detail page with hero, key facts, all sources, share, add to calendar (.ics), save
- [x] **LIST-07**: Sidebar views: Closing soon, Online, In India, International, Free to enter, by theme
- [x] **LIST-08**: Loading skeletons, empty states and error states for every list

### Library & Pages (PAGE)

- [x] **PAGE-01**: Saved page: saved events grouped by closing window, expired saved items explained, export saved list (.ics and JSON)
- [x] **PAGE-02**: Settings with tabs: Account (coming soon), Appearance, Notifications, Privacy & data, Preferences
- [x] **PAGE-03**: Appearance: theme Night/Day/System, density comfortable/compact, reduce motion override, text size
- [x] **PAGE-04**: Notifications: deadline reminder offsets (existing saved-store), browser/email push marked coming soon
- [x] **PAGE-05**: Privacy & data: clear saved events, clear location, reset preferences, export all local data, plain-language data statement
- [x] **PAGE-06**: Preferences: default location scope, default sort, default themes applied on Explore
- [x] **PAGE-07**: Help & Support page (reference 2): "How can we help?" search over FAQ, topic cards, accordion FAQ, contact and "report a missing hackathon" marked coming soon
- [x] **PAGE-08**: About page: story, how the index works (crawl → filter → merge → expire), live source list and stats
- [x] **PAGE-09**: Sources status page restyled into the new shell

### Quality (QA)

- [x] **QA-01** (axe clean; no manual keyboard/screen-reader pass): WCAG 2.2 AA contrast in both themes; full keyboard navigation; visible focus rings
- [x] **QA-02**: Reduced-motion path for every animation
- [x] **QA-03** (not measured on production): Performance: landing LCP ≤ 2.5 s, CLS < 0.1, globe ≥ 50 fps on a mid-range laptop, paused when offscreen
- [x] **QA-04**: Responsive at 360, 768, 1024, 1440 px with no horizontal scroll
- [x] **QA-05**: GSD 6-pillar UI review (copy, visuals, color, typography, spacing, experience) scores ≥ 3/4 on each pillar

## v2 Requirements (deferred)

- **AUTH-01**: Sign in and sync saved events across devices
- **NOTIF-01**: Email / push deadline reminders
- **COMM-01**: Community, team finder, event submissions
- **EVT-01**: Non-hackathon event types (conferences, meetups) once the crawler supports them

## Out of Scope

| Feature | Reason |
|---|---|
| Paid 3D/animation services or stock video | $0 budget |
| Rewriting the crawler or data model | Done in earlier phases; UI consumes it as is |
| Native mobile app | Web only this milestone |

## Traceability

| Requirement | Phase | Status |
|---|---|---|
| DS-01..06 | Phase 1 | Done |
| LAND-01..03, LAND-05..07 | Phase 2 | Done |
| LAND-04 | Phase 3 | Done |
| SHELL-01..05 | Phase 4 | Done |
| LIST-01..08 | Phase 5 | Done |
| PAGE-01..09 | Phase 6 | Done |
| QA-01..05 | Phase 7 (and verified in every phase) | Done |

---
*Requirements defined: 2026-10-04*
