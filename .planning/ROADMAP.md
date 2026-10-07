# Roadmap: WEST UI/UX Redesign

## Overview

Lay a new design system first, then build the cinematic landing (globe + scroll story, then capability
sections), then the app shell, the Explore experience, the remaining pages, and finally a polish and audit
pass. Each phase leaves the app deployable.

## Phases

- [x] **Phase 1: Design System Foundation** - Tokens, fonts, themes, wordmark, motion primitives, dependencies
- [x] **Phase 2: Landing — Globe & Scroll Story** - WebGL Earth spinning west, scroll acceleration, wordmark reveal/exit
- [x] **Phase 3: Landing — Capability Showcase** - Cinematic sections showing what WEST does, with live data
- [x] **Phase 4: App Shell & Navigation** - Sidebar layout, top bar, command palette, routing, URL-synced filters
- [x] **Phase 5: Explore — Trending Banner & Listing** - 3 s trending carousel, full listing, new cards, event detail
- [x] **Phase 6: Library & Pages** - Saved, Settings, Help & Support, About, Sources
- [x] **Phase 7: Polish, Accessibility & Performance** - Motion pass, a11y, perf budgets, 6-pillar UI review

## Phase Details

### Phase 1: Design System Foundation
**Goal**: Every later phase builds on one shared, documented visual language.
**Depends on**: Nothing
**Requirements**: DS-01, DS-02, DS-03, DS-04, DS-05, DS-06
**Success Criteria** (what must be TRUE):
  1. Switching Night/Day/System changes every existing page with no unreadable text
  2. Headings render in Unbounded, body in Geist, dates/counts in Geist Mono
  3. `<WestWordmark>` renders the current logo in white-on-dark and ink-on-light, with optional glow
  4. `Reveal`/`Stagger` animate on scroll and do nothing when reduced motion is on
**Plans**: 2 plans

Plans:
- [x] 01-01: Tokens, fonts, themes (Night/Day/System) in `styles.css` and theme provider
- [x] 01-02: Dependencies (`motion`, `lenis`), motion primitives, `<WestWordmark>`, base components restyle

### Phase 2: Landing — Globe & Scroll Story
**Goal**: The first screen is a spinning Earth that accelerates westward as you scroll and reveals WEST.
**Depends on**: Phase 1
**Requirements**: LAND-01, LAND-02, LAND-03, LAND-05, LAND-06, LAND-07
**Success Criteria** (what must be TRUE):
  1. On load, the Earth spins with continents moving right → left
  2. Scrolling the pinned hero speeds the spin up smoothly; scrolling back slows it down
  3. The WEST wordmark sweeps in, holds, and exits before the next section appears
  4. With reduced motion or no WebGL, a still poster and the wordmark show instead
**Plans**: 3 plans

Plans:
- [x] 02-01: `GlobeCanvas` (ogl shader: land mask, grid, rim glow, stars) with westward rotation and speed API
- [x] 02-02: Pinned hero scroll timeline (Lenis + motion `useScroll`): spin acceleration, wordmark reveal/hold/exit, chips
- [x] 02-03: Fallback poster, lazy loading, offscreen pause, landing nav + CTA

### Phase 3: Landing — Capability Showcase
**Goal**: After the wordmark exits, the page tells the WEST story with live data and cinematic motion.
**Depends on**: Phase 2
**Requirements**: LAND-04
**Success Criteria** (what must be TRUE):
  1. Six sections play in order with scroll-linked animation, each showing real data
  2. Every section has a working link into the app
  3. The page is fully readable with animations disabled
**Plans**: 2 plans

Plans:
- [x] 03-01: Live index counter, sources orbit/marquee, smart-filters demo, closing-soon countdown stack
- [x] 03-02: "One listing, every source" merge visual, company radar, final CTA + footer

### Phase 4: App Shell & Navigation
**Goal**: One sidebar-based shell hosts every app page.
**Depends on**: Phase 1
**Requirements**: SHELL-01, SHELL-02, SHELL-03, SHELL-04, SHELL-05
**Success Criteria** (what must be TRUE):
  1. Sidebar collapses to icons on desktop and becomes a drawer on mobile
  2. ⌘K / Ctrl+K opens a palette that finds events, filters and pages
  3. Old `/search` and `/discover` links land on the new pages with their query intact
  4. Copying the URL of any filtered view reproduces it
**Plans**: 2 plans

Plans:
- [x] 04-01: `_app` layout route, `AppSidebar`, `TopBar`, route moves and redirects, coming-soon screen
- [x] 04-02: Command palette, URL-synced filter state hook, keyboard shortcuts

### Phase 5: Explore — Trending Banner & Listing
**Goal**: Explore opens on a 3-second trending banner above the complete, filterable list.
**Depends on**: Phase 4
**Requirements**: LIST-01..LIST-08
**Success Criteria** (what must be TRUE):
  1. Banner advances every 3 s and pauses on hover, focus or a hidden tab
  2. All ~420 hackathons are reachable, ordered by closing date by default
  3. Each card shows a countdown, fee, mode, location, prize and sources; save and calendar work
  4. Event detail shows every source and exports a valid .ics file
**Plans**: 3 plans

Plans:
- [x] 05-01: Trending score + `TrendingBanner` (embla, 3 s autoplay, iridescent backgrounds)
- [x] 05-02: `EventCard` v2, grid/list toggle, incremental rendering, skeleton/empty/error states, filter panel restyle, sidebar views
- [x] 05-03: Event detail redesign, share, `.ics` export utility

### Phase 6: Library & Pages
**Goal**: Saved, Settings, Help & Support, About and Sources work and match the new design.
**Depends on**: Phase 4 (Phase 5 for cards)
**Requirements**: PAGE-01..PAGE-09
**Success Criteria** (what must be TRUE):
  1. Saving an event anywhere shows it on Saved, grouped by closing window
  2. Every Appearance, Privacy and Preferences setting takes effect immediately and persists
  3. Help search filters the FAQ live; coming-soon items are clearly labelled
  4. About shows live counts and sources
**Plans**: 3 plans

Plans:
- [x] 06-01: Saved page v2 (groups, export .ics/JSON, expired note)
- [x] 06-02: Settings (tabs per reference 3) with `preferences-store`
- [x] 06-03: Help & Support (reference 2), About, Sources restyle

### Phase 7: Polish, Accessibility & Performance
**Goal**: The redesign is fast, accessible and consistent.
**Depends on**: Phases 2–6
**Requirements**: QA-01..QA-05
**Success Criteria** (what must be TRUE):
  1. Lighthouse (mobile) on landing: Performance ≥ 85, Accessibility ≥ 95
  2. Keyboard-only walkthrough of every page succeeds
  3. 6-pillar UI review written to `.planning/phases/07-polish/07-UI-REVIEW.md` with all pillars ≥ 3
**Plans**: 2 plans

Plans:
- [x] 07-01: Accessibility and reduced-motion audit and fixes
- [x] 07-02: Performance budget pass and 6-pillar UI review

## Progress

| Phase | Plans Complete | Status | Completed |
|---|---|---|---|
| 1. Design System Foundation | 2/2 | Complete | 2026-10-04 |
| 2. Landing — Globe & Scroll Story | 3/3 | Complete | 2026-10-04 |
| 3. Landing — Capability Showcase | 2/2 | Complete | 2026-10-04 |
| 4. App Shell & Navigation | 2/2 | Complete | 2026-10-04 |
| 5. Explore — Trending Banner & Listing | 3/3 | Complete | 2026-10-04 |
| 6. Library & Pages | 3/3 | Complete | 2026-10-04 |
| 7. Polish, Accessibility & Performance | 2/2 | Complete | 2026-10-04 |

Execution order: 1 → 2 → 3 and 1 → 4 → 5 → 6 can run as two tracks; 7 last.

---

# Milestone 2: Accounts & Sync (Supabase)

**Started:** 2026-10-06 · Requirements: `REQUIREMENTS.md` (Milestone 2) · Research: `research/SUPABASE.md`
· **User setup first:** `SUPABASE-SETUP.md`

Optional accounts (Google or email + password) that sync saved and starred hackathons,
settings, theme and recently viewed across devices. Hackathon data stays in D1.

- [x] **Phase 8: Supabase Foundation** - Client, env, schema + RLS migration, types
- [x] **Phase 9: Authentication** - Google + email (name/email/password), confirm/reset flows, animated auth stage, account menu
- [x] **Phase 10: User Data Sync** - Saved + starred, preferences, theme, recent; guest merge
- [x] **Phase 11: Account, Privacy & Verification** - Account settings, export/delete, copy, end-to-end checks

### Phase 8: Supabase Foundation
**Goal**: Supabase is wired in and the schema exists, with zero visible change.
**Depends on**: User completes SUPABASE-SETUP Parts 1–4
**Requirements**: DB-01..DB-05
**Success Criteria**:
  1. Build passes with and without `.env`; without it the app is exactly today's
  2. Four tables with RLS exist in Supabase and in `supabase/migrations/`
**Plans**: 1 plan
- [x] 08-01: Dependencies, env, client factory, types, migration file

### Phase 9: Authentication
**Goal**: People can create an account with Google or email, confirm, sign in, reset and sign out.
**Depends on**: Phase 8; SUPABASE-SETUP Parts D, E (F for real email delivery)
**Requirements**: AUTH-01..AUTH-08
**Success Criteria**:
  1. Google and email sign-ups each create one `profiles` row with the email
  2. A confirmation link opened on another device signs the person in
  3. Off-site redirect attempts end on /explore
**Specs**: `09-CONTEXT.md` (auth), `09-UI-SPEC.md` (auth stage design + motion)
**Plans**: 3 plans
- [x] 09-01: AuthProvider, redirect safety, error map, form schemas
- [x] 09-02: Auth stage + /login, /signup, /forgot-password, /reset-password, /auth/callback, /auth/confirm
- [x] 09-03: Landing nav Sign in, sidebar AccountMenu, command palette actions

### Phase 10: User Data Sync
**Goal**: Signed-in people see the same saved/starred list and settings on every device.
**Depends on**: Phase 9
**Requirements**: DATA-01..DATA-08
**Success Criteria**:
  1. Change on device A appears on device B after focus/reload
  2. Guest data merges on first sign-in; nothing lost
  3. Guests notice no change except the new Star button
**Spec**: `10-STORAGE-SPEC.md`
**Plans**: 2 plans
- [x] 10-01: Saved + starred (store backend switch, merge planner, Star UI, Saved page, sidebar)
- [x] 10-02: Preferences, theme, reminder offsets, recently viewed

### Phase 11: Account, Privacy & Verification
**Goal**: People can manage, export and delete their account; copy is truthful; everything verified.
**Depends on**: Phases 9, 10
**Requirements**: ACCT-01..ACCT-06, QA-06..QA-08
**Plans**: 2 plans
- [x] 11-01: Account tab, privacy export, delete account, copy updates
- [x] 11-02: Automated + RLS + manual flow matrix (local only)

| Phase | Plans | Status |
|---|---|---|
| 8. Supabase Foundation | 1/1 | Built 2026-10-07 |
| 9. Authentication | 3/3 | Built 2026-10-07 (live sign-in unverified) |
| 10. User Data Sync | 2/2 | Built 2026-10-07 (live sync unverified) |
| 11. Account, Privacy & Verification | 2/2 | Built 2026-10-07; manual flows pending, see 11-VERIFICATION.md |

Execution order: 08-01 → 09-01 → 09-02 → 09-03 → 10-01 → 10-02 → 11-01 → 11-02, one commit each.
Trigger: the user says **"execute latest"**.
