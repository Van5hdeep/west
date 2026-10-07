# Phase 10 Context: User Data Sync (Saved, Starred, Preferences, Theme, Recent)

> The authoritative, detailed version is **`10-STORAGE-SPEC.md`** (inventory, read/write paths,
> merge, sign-out, invariants). This file is the summary.

## Goal
When signed in, saved + starred events, Settings, theme, reminder offsets and recently viewed
live in Supabase and follow the person to every device. Signed out, everything behaves exactly
as today in localStorage. No component outside the stores changes its API.

## Principle: stores keep their public API, swap their backend

```
             ┌───────────── useSaved() / usePreferences() / useTheme() / useRecent() ─────────────┐
             │                    (unchanged for SaveButton, Settings tabs, Saved page …)         │
             └───────────────────────────────┬────────────────────────────────────────────────────┘
                                             │
                       ┌─────────────────────┴─────────────────────┐
                 status = guest/disabled                     status = signed-in
                 localStorage (today)                        src/lib/user-data/*-remote.ts
                                                             (Supabase, RLS) + localStorage cache
                                                               tagged with owner = user.id
```

## What syncs where

| Store | Table / column | Write pattern |
|---|---|---|
| `saved-store` ids | `saved_events` rows | toggle → `upsert` / `delete` single row (optimistic) |
| `saved-store` stars (new) | `saved_events.starred`, `starred_at` | `upsert {starred}`; star on unsaved event saves it |
| `saved-store` alert offsets | `user_preferences.alert_offsets` | debounced 800 ms `update` |
| `preferences-store` | `user_preferences.prefs` | debounced 800 ms `update` (whole object) |
| `theme` | `user_preferences.theme` | immediate `update`; localStorage still written for init script |
| `recent-store` | `recently_viewed` | `upsert {viewed_at: now}` fire-and-forget; trigger trims to 20 |
| snapshot | `saved_events.snapshot` | written on save from the Opportunity in hand: `{title, url, closes, organizer, source}` |

Bulk actions on Saved (`clearIds`, `clearAll`) → one `delete … in (…)`.

## Merge on sign-in (decision D9) — pure function `planMerge(local, remote)`

Runs once per user per device (`localStorage["west.merged.<uid>"] = ISO date`).

| Data | Rule |
|---|---|
| Saved | union by event_id; `saved_at` = earliest; `starred` = local OR remote |
| Recent | union, newest `viewed_at` wins, keep 20 |
| Prefs/theme/offsets | remote `prefs` is `{}` → upload local (incl. theme + offsets); else remote wins and overwrites local |

Output: `{ upserts: SavedEventInsert[], recentUpserts, prefsUpload | null, finalLocal }`.
After merge: toast "Synced N saved hackathons to your account" when N > 0.

## Sign-out (decision D10)
Reset saved ids, stars and recent to empty and remove `west.saved` / `west.recent`; keep
`west.prefs` / `west.theme` (they are the device's look until the next sign-in).

## Freshness
- Refetch saved + prefs on window focus (throttled to once per 60 s) and on `TOKEN_REFRESHED`.
- No Supabase Realtime in v1 (focus refetch is enough, and saves a websocket per tab).

## Failure behaviour
- Write fails → revert that change, toast "Couldn't save — check your connection", log once.
- Initial load fails → keep showing the cached localStorage copy (owner-tagged), retry on focus.
- `saved_events limit reached` → toast "You can save up to 2,000 hackathons".

## UI additions
- **Star** toggle: `StarButton` next to `SaveButton` on `EventCard`, `EventRow` and event detail
  (lucide `Star`, filled when starred, `aria-pressed`, label "Star"/"Unstar").
- **Saved page:** "Starred" group pinned above closing-date groups; filter chip All / Starred;
  JSON export includes `starred`.
- **Sidebar Library:** "Starred" item → `/saved?view=starred` with count badge.
- **Sync nudge** (guest only, dismissible, stored in `west.nudge.sync`): on Saved page when ≥ 3
  saved: "Sign in to keep these on every device".
- Settings → Account shows "Synced to <email>" (a live "last synced" indicator is out of scope).

## Out of scope
Offline write queue, Realtime, syncing location / notification log / onboarding / sidebar state.
