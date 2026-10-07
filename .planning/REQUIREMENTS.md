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

---

# Milestone 2 Requirements: Accounts & Sync (Supabase)

**Defined:** 2026-10-06 · Research: `research/SUPABASE.md` · Setup: `SUPABASE-SETUP.md`
Supersedes v2 item AUTH-01 above. Signing in stays optional; every feature keeps working as a guest.

### Database (DB)

- [x] **DB-01**: Supabase project (free, Mumbai) with `profiles`, `user_preferences`, `saved_events`, `recently_viewed`
- [x] **DB-02**: Row Level Security: each row readable/writable only by its owner; anon has no access
- [x] **DB-03**: Sign-up trigger creates the profile (with email) and default preferences; email changes propagate
- [x] **DB-04**: Schema lives in `supabase/migrations/`; typed client in `src/integrations/supabase/`
- [x] **DB-05**: App builds and runs unchanged when Supabase env vars are absent

### Authentication (AUTH)

- [x] **AUTH-01**: Continue with Google (PKCE), returning to the page the person started on
- [x] **AUTH-02**: Email sign-up form with name, email and password; name stored in `profiles.display_name`, email in `profiles.email`
- [x] **AUTH-03**: Email confirmation via `token_hash` link that works on any device
- [x] **AUTH-04**: Email sign-in with friendly, non-enumerating errors and "resend confirmation"
- [x] **AUTH-05**: Forgot password → email → set new password
- [x] **AUTH-06**: Sign out (this device / everywhere); redirect targets restricted to same-site paths
- [x] **AUTH-07**: Sidebar account menu (guest / signed-in / loading / disabled states) and palette actions
- [x] **AUTH-08**: Auth stage (`/login`, `/signup`, recovery, callback/confirm) built from the landing page's globe, wordmark and glass, with state-driven animation (09-UI-SPEC), accessible and mobile-friendly

### User data (DATA)

- [x] **DATA-01**: Saved events sync to the account (with a small snapshot of title/url/closing date)
- [x] **DATA-02**: Starred events: star toggle on cards, rows and detail; starring implies saved
- [x] **DATA-03**: Saved page shows a pinned "Starred" group and an All / Starred filter; sidebar "Starred" item
- [x] **DATA-04**: Preferences (density, text size, motion, landing animation, deadline alerts, Explore defaults) sync
- [x] **DATA-05**: Theme and reminder offsets sync; theme stays flash-free on load
- [x] **DATA-06**: Recently viewed (20) syncs
- [x] **DATA-07**: Guest data merges into the account on first sign-in per device, nothing lost
- [x] **DATA-08**: Sign-out removes synced lists from the device; location, notification log, onboarding and sidebar state stay device-only

### Account & privacy (ACCT)

- [x] **ACCT-01**: Settings → Account: profile (name editable, email read-only, provider)
- [x] **ACCT-02**: Change email and password (email accounts)
- [x] **ACCT-03**: Weekly digest opt-in stored (sending is a later milestone)
- [x] **ACCT-04**: Delete account (typed confirmation) removes auth user and all rows
- [x] **ACCT-05**: Privacy export includes account data
- [x] **ACCT-06**: Privacy, About, FAQ and coming-soon copy describe optional accounts truthfully

### Quality (QA, continued)

- [x] **QA-06**: Unit tests for redirect safety, schemas, merge planner, local-format parsing
- [ ] **QA-07**: RLS smoke test passes (`08-RLS-CHECK.sql`)
- [ ] **QA-08**: Manual flow matrix (11-02) passes locally across two browsers

### Milestone 2 out of scope

| Feature | Reason |
|---|---|
| Sending email digests / push reminders | Needs a scheduled sender; separate milestone |
| Magic-link, GitHub or other providers | Google + email cover the ask; easy to add later |
| Offline write queue, Realtime | Focus refetch is enough for v1 |
| Syncing location | Sensitive and per-device |
| Storing hackathons in Supabase | They stay in D1 with the crawler |

### Milestone 2 traceability

| Requirement | Phase |
|---|---|
| DB-01..05 | Phase 8 |
| AUTH-01..08 | Phase 9 |
| DATA-01..08 | Phase 10 |
| ACCT-01..06, QA-06..08 | Phase 11 |
