# Phase 6: Library & Pages - Context

**Gathered:** 2026-10-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Saved, Settings, Help & Support, About, Sources and Privacy pages in the new shell. Everything that works
without accounts is fully functional (stored in localStorage); everything else is visibly "Coming soon".

</domain>

<decisions>
## Implementation Decisions

### Saved (works today via `saved-store`)
- **D-01:** Groups: "Closing this week", "Closing this month", "Later", "No date listed". Saved events that
  have expired no longer appear in the index; show a quiet note "{n} saved hackathons closed and were
  removed" (compare saved ids with index) and a "Clear closed" button.
- **D-02:** Actions: export all saved to calendar (.ics, one file), export JSON, remove, sort within groups by
  closing date. Empty state with CTA to Explore.

### Settings (reference 3 layout: horizontal tabs, two-column rows)
- **D-03:** Tabs:
  - **Account** — Coming soon panel (sign in, sync across devices, email alerts) with disabled preview rows.
  - **Appearance** — Theme Night/Day/System (radio cards with previews); Density Comfortable/Compact;
    Text size Default/Large (root font-size 16 → 17 px); Reduce motion: Follow system / Always reduce /
    Allow (sets `html[data-motion]`); Landing animation on/off (skips globe on revisit).
  - **Notifications** — Deadline reminder offsets (existing `alertOffsets`: 14, 7, 3, 1 days) used for .ics
    VALARMs and in-app "closing soon" alert strip; Browser push / Email digests → Soon.
  - **Privacy & data** — Plain-language statement ("WEST has no accounts. Your saved events, preferences and
    recently viewed list live only in this browser."); Export my data (JSON of all `west.*` keys); Clear
    saved; Clear recently viewed; Clear location; Reset all preferences (confirm dialog); Location: device
    location is only used when you press "Use my location" and is sent to OpenStreetMap Nominatim to find
    your city (state this honestly).
  - **Preferences** — Default location scope (Any / India / Outside India / Online), default sort, default
    themes, default view (grid/list); applied on Explore only when the URL has no explicit params.
- **D-04:** `src/lib/preferences-store.tsx`: context + localStorage `west.prefs` with schema versioning;
  `theme` lives in ThemeProvider (Phase 1) but is surfaced here.

### Help & Support (reference 2)
- **D-05:** Hero "How can we help you?" with "help" underlined in accent; pill search filtering FAQ live
  (title + body, highlight matches). Topic cards: Getting started · Filters & sorting · Saved & reminders ·
  Data & sources · Community (Soon).
- **D-06:** FAQ content (at least 14 entries) written from real behavior: what WEST indexes, how often it
  updates (every 3 hours), why an event disappeared (expired), what "Free"/"Paid" means and how it's
  detected, how India/Worldwide/Online are decided, how duplicates merge, how trending is chosen, how
  to save and export to calendar, privacy, missing hackathon (Soon: submission form), keyboard shortcuts.
- **D-07:** Contact & support: "Report a missing hackathon" and "Contact support" cards → Soon (no backend);
  "Check index status" → /sources.

### About
- **D-08:** Sections: mission line; how it works (4-step animated pipeline: Crawl → Understand → Merge →
  Expire) using `Stagger`; live stats (open events, sources, last crawl); sources grid; principles
  (free, no accounts needed, respects robots.txt); credits (data sources, globe data attribution).

### Sources & Privacy
- **D-09:** Sources page restyled: health table with state dot, events found, last checked, error note.
- **D-10:** Privacy page restyled to match Help typography; content updated to reflect localStorage-only data.

</decisions>

<canonical_refs>
## Canonical References

- `.planning/phases/06-library-pages/06-UI-SPEC.md`
- `.planning/research/UI-REFERENCES.md` §2, §3
- `src/lib/saved-store.tsx`, `src/lib/theme.tsx`, `src/lib/recent-store.tsx`, `src/lib/calendar.ts`
- `src/routes/sources.tsx`, `src/routes/about.tsx`, `src/routes/privacy.tsx`, `src/routes/saved.tsx`

</canonical_refs>

<deferred>
## Deferred Ideas

- Accounts, email/push notifications, community, event submissions (v2).

</deferred>

---

*Phase: 06-library-pages*
*Context gathered: 2026-10-04*
