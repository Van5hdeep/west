# Phase 10 Storage Spec: What is stored, where, and how it moves

**Updated:** 2026-10-07 · Schema: `../08-supabase-foundation/08-SCHEMA.sql` (installed and verified)
· Auth: `../09-authentication/09-CONTEXT.md`

## 1. Data inventory (complete)

| # | Data | Guest (today) | Signed in | Table / column | Written when |
|---|---|---|---|---|---|
| 1 | Email | — | Supabase | `auth.users.email` → `profiles.email` (trigger) | sign-up, confirmed email change |
| 2 | Name | — | Supabase | `profiles.display_name` | sign-up form `full_name` / Google name (trigger); Settings edit |
| 3 | Avatar | — | Supabase | `profiles.avatar_url` | Google picture (trigger) |
| 4 | Sign-in method | — | Supabase | `profiles.auth_provider` | trigger |
| 5 | Weekly digest opt-in | — | Supabase | `profiles.email_digest` | Settings → Account (phase 11) |
| 6 | Last seen | — | Supabase | `profiles.last_seen_at` | once/day per device |
| 7 | Saved events | `west.saved.ids` | Supabase + cache | `saved_events` row | save / unsave / clear |
| 8 | Starred events | `west.saved.starred` | Supabase + cache | `saved_events.starred`, `starred_at` | star / unstar |
| 9 | Event snapshot | — | Supabase | `saved_events.snapshot` | on save, if the event object is at hand |
| 10 | Reminder offsets (14/7/3/1 days) | `west.saved.alerts` | Supabase + cache | `user_preferences.alert_offsets` | Settings → Notifications |
| 11 | Preferences (density, text size, motion, landing animation, deadline alerts, Explore defaults) | `west.prefs` | Supabase + cache | `user_preferences.prefs` (jsonb) | Settings → Appearance / Preferences / Notifications |
| 12 | Theme | `west.theme` | Supabase + cache | `user_preferences.theme` | Settings → Appearance, theme toggle |
| 13 | Recently viewed (20) | `west.recent` | Supabase + cache | `recently_viewed` | opening an event page |
| 14 | Location | `west.location` | **device only** | — | never uploaded |
| 15 | Reminders already shown | `west.notified` | **device only** | — | per-device notifications |
| 16 | Onboarding done | `west.onboarding` | **device only** | — | browser permissions are per device |
| 17 | Sidebar collapsed | `west.sidebar` | **device only** | — | screen-specific |
| 18 | Last Explore query (session) | `west.explore.last` | **device only** | — | tab-scoped |
| 19 | Auth session | — | cookie `sb-…-auth-token` | managed by supabase-js | sign-in / refresh |
| 20 | Pending redirect after email confirm | `west.auth.next` (1 h) | device only | — | email sign-up |
| 21 | Merge done marker | `west.merged.<uid>` | device only | — | first sign-in on this device |
| 22 | Sync nudge dismissed | `west.nudge.sync` | device only | — | Saved page |

Hackathons themselves stay in Cloudflare D1. Only event ids (`<source>-<slug>`, stable) and the
small snapshot `{ title, url, closes?, organizer?, source? }` are copied into Supabase.

## 2. Architecture

```
components ──► useSaved / usePreferences / useTheme / useRecent      (public APIs unchanged,
                       │                                             plus star functions)
                       ▼
             ┌─ guest | disabled ─► localStorage (today's code path)
   store ────┤
             └─ signed-in ───────► user-data/*-remote.ts ─► getSupabase() ─► Postgres (RLS)
                                    └──► localStorage cache tagged { owner: uid }
```

New modules (`src/lib/user-data/`):

| File | Exports |
|---|---|
| `saved-remote.ts` | `fetchSaved()`, `upsertSaved(rows)`, `setStarred(id, starred)`, `deleteSaved(ids)` |
| `preferences-remote.ts` | `loadPreferences(uid)` (one shared in-flight promise per uid, used by Theme, Prefs and Saved offsets), `queuePreferences(patch)` (debounced 800 ms, coalesced, flushed on `pagehide`), `resetPreferences()` |
| `recent-remote.ts` | `fetchRecent()`, `touchRecent(id)`, `clearRecentRemote()` |
| `merge.ts` | `planMerge(local, remote)` — pure |
| `snapshot.ts` | `toSnapshot(event: Opportunity): SavedSnapshot` |
| `local-cache.ts` | `readOwned(key, uid)`, `writeOwned(key, uid, value)`, `clearSynced()` |

All remote functions return `{ ok: true, data } | { ok: false, error }` and never throw.

## 3. Read paths

| Moment | What happens |
|---|---|
| App load, guest | Exactly today: each store reads its localStorage key after mount |
| App load, signed in | Store shows the **owned cache** immediately (if `owner === uid`), then fetches remote and replaces state |
| Sign-in (`signed-in` event) | Run merge (§5) if `west.merged.<uid>` is absent; else fetch remote |
| Window focus | Refetch saved + preferences (throttled 60 s), recent on Recent page mount |
| Remote fetch fails | Keep cache, `console.warn` once, retry on next focus |

Queries:
```ts
from("saved_events").select("event_id, starred, saved_at, snapshot").order("saved_at", { ascending: false })
from("user_preferences").select("theme, prefs, alert_offsets").single()
from("recently_viewed").select("event_id, viewed_at").order("viewed_at", { ascending: false }).limit(20)
```
RLS scopes every query to the caller; no `eq("user_id", …)` needed for reads (still added for
clarity and index use).

## 4. Write paths (optimistic)

| Action | Local state | Remote call | On failure |
|---|---|---|---|
| Save | add id first | `upsert({ user_id, event_id, snapshot }, { onConflict: "user_id,event_id" })` | remove id, toast "Couldn't save — check your connection" |
| Unsave | remove id + star | `delete().eq("event_id", id)` | re-add, toast |
| Star (unsaved event) | add id + star | `upsert({ …, starred: true, starred_at: now })` | revert both |
| Star / unstar (saved) | toggle star | `update({ starred, starred_at }).eq("event_id", id)` | revert |
| Clear closed / clear all | remove ids | `delete().in("event_id", ids)` | restore, toast |
| Reminder offsets | update | `queuePreferences({ alert_offsets })` | keep local, retry next change/focus |
| Prefs change | update | `queuePreferences({ prefs })` (whole parsed object) | same |
| Theme change | update + `west.theme` | `queuePreferences({ theme })` | same |
| Reset prefs | defaults | `queuePreferences({ prefs: DEFAULT_PREFS, theme: "night", alert_offsets: [7,1] })` | same |
| View event | prepend | `upsert({ event_id, viewed_at: now })` fire-and-forget (trigger trims to 20) | ignore |
| Clear recent | empty | `delete()` all own rows | toast |

Special errors: `check_violation` with "saved_events limit reached" → toast "You can save up to
2,000 hackathons." `PGRST301`/401 (expired session) → supabase-js refreshes automatically; if
refresh fails the provider receives `SIGNED_OUT`.

The owned localStorage cache is rewritten after every successful remote write, so a reload while
offline shows the latest known state.

## 5. First sign-in on a device: merge

`planMerge(local, remote)` — pure, unit-tested:

| Data | Rule |
|---|---|
| Saved | union by `event_id`; `saved_at` = earliest of the two; `starred` = local OR remote |
| Snapshot | remote if present, else local (guests have none) |
| Recent | union, newest `viewed_at` per id, top 20 |
| Prefs / theme / offsets | remote `prefs` is `{}` (row created by trigger, never saved) → upload local prefs + theme + offsets; otherwise remote wins and overwrites local |

Execution: `upsertSaved(plan.upserts)` (one request, ≤ 2000 rows), `touchRecent` batch upsert,
optional preferences upload → set `west.merged.<uid>` → toast "Added N saved hackathons to your
account" when N > 0. If any step fails, the marker is not set and the merge re-runs next time
(all operations are idempotent upserts).

## 6. Sign-out

On `signed-out` (any tab, any scope):
1. Saved ids, stars, recent → empty; remove `west.saved`, `west.recent` (they are account copies).
2. Keep `west.prefs`, `west.theme` (the device keeps its look; next guest edits are local).
3. Keep device-only keys (§1 rows 14–18).
4. Flush any queued preference write **before** sign-out (`signOut` awaits `flushPreferences()`).

## 7. Account deletion (phase 11)
`rpc("delete_my_account")` → `auth.users` row deleted → cascades remove `profiles`,
`user_preferences`, `saved_events`, `recently_viewed`. Then `signOut()` and §6 cleanup plus
`west.merged.*`, `west.lastSeen.*`.

## 8. Export (phase 11)
Settings → Privacy → Export JSON adds, when signed in:
`{ account: { profile, preferences, saved_events, recently_viewed } }` fetched live.

## 9. API changes visible to components

| Hook | Added | Unchanged |
|---|---|---|
| `useSaved()` | `starredIds`, `isStarred(id)`, `toggleStarred(id, event?)`, `toggleSaved(id, event?)` optional 2nd arg, `syncing: boolean` | everything else |
| `SaveButton` | optional `event?: Opportunity` prop (passed by EventCard, EventRow, event detail) for the snapshot | — |
| `StarButton` (new) | `{ id, event?, size }` | — |
| `usePreferences()`, `useTheme()`, `useRecent()` | none | all |

## 10. Invariants (tests or manual checks)
1. Guest behaviour is byte-for-byte today's (except the new Star button).
2. A user never sees another user's cache (`owner` check).
3. No write is lost silently: failure → revert + toast.
4. Merge never removes data from either side.
5. Starred ⇒ saved, in state and in the database.
6. `prefs` from the database always passes through `parsePrefs` before use.
7. Two browsers converge after focus/reload.
