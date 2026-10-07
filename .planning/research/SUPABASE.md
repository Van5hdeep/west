# Research: Accounts & User Data on Supabase

**Date:** 2026-10-06
**Milestone:** 2 — Accounts & Sync (phases 8–11)

## 1. What the app stores today (audit)

Every piece of per-person state is in the browser. Found by grepping every `localStorage` /
`sessionStorage` use under `src/`.

| Key | Owner | What it holds | Decision |
|---|---|---|---|
| `west.saved` | `src/lib/saved-store.tsx` | saved event ids + reminder offsets (`[7, 1]`) | **Sync** → `saved_events`, offsets → `user_preferences.alert_offsets` |
| *(new)* starred | `saved-store.tsx` (extended) | stars on saved events | **Sync** → `saved_events.starred` |
| `west.prefs` | `src/lib/preferences-store.tsx` | density, text size, motion, landing animation, deadline alerts on/off, Explore defaults (region, sort, themes, view) | **Sync** → `user_preferences.prefs` (jsonb, validated by `parsePrefs`) |
| `west.theme` | `src/lib/theme.tsx` | night / day / system | **Sync** → `user_preferences.theme`, still mirrored to localStorage for the flash-free init script |
| `west.recent` | `src/lib/recent-store.tsx` | last 20 viewed event ids | **Sync** → `recently_viewed` (trimmed to 20 by trigger) |
| `west.location` | `src/lib/location-store.tsx` | lat/long + city/state/country | **Device-only.** Precise location is sensitive and per-device; not uploaded |
| `west.notified` | `src/lib/notifications.ts` | reminder keys already shown | **Device-only.** Browser notifications are per-device |
| `west.onboarding` | `src/lib/onboarding.ts` | permissions page shown | **Device-only.** Permissions are granted per browser |
| `west.sidebar` | `src/components/shell/AppShell.tsx` | sidebar collapsed | **Device-only.** Screen-size dependent UI state |
| `west.explore.last` (session) | `src/lib/last-explore.ts` | last Explore query | **Device-only.** Tab session state |
| *(new)* — | `profiles` | email, name, avatar, provider, email-digest opt-in | **Server only** (created by trigger on sign-up) |

Hackathon data stays in **Cloudflare D1** (written by the GitHub Actions crawler, read by
`src/events.functions.ts`). Supabase never holds events, only references to D1 ids. Ids are
`${source.id}-${slug(sourceUrl)}` (`src/server/ingestion/service.ts:152`), stable across crawls,
so a plain `text` column with no foreign key is right. A small `snapshot` jsonb on each saved row
(title, url, closes, organizer) keeps closed or delisted events readable.

## 2. Architecture

```
Browser (React, TanStack Start client)
 ├─ AuthProvider  ── supabase-js (@supabase/ssr createBrowserClient, PKCE, cookie session)
 │                    ├─ Google OAuth  →  supabase.co/auth/v1/callback → /auth/callback?code
 │                    └─ Email+password → confirmation mail → /auth/confirm?token_hash
 ├─ SavedProvider / PreferencesProvider / ThemeProvider / recent-store
 │      guest:     localStorage (unchanged behaviour)
 │      signed in: Supabase tables (RLS) + localStorage as cache
 └─ events: TanStack server functions → Cloudflare Worker → D1   (unchanged)

Supabase (free plan): auth.users → trigger → public.profiles, public.user_preferences
                      public.saved_events, public.recently_viewed  (RLS: owner only)
                      rpc delete_my_account(), rpc ping()
```

### Decisions

| # | Decision | Why |
|---|---|---|
| D1 | **Guest mode stays.** Signing in is optional; it adds sync, never gates a feature. | Core value is "within seconds"; the about page promises no sign-up wall. |
| D2 | **Browser talks to Supabase directly**, protected by RLS. No server functions for user data in v1. | Fewest moving parts; the Worker needs no Supabase secrets; standard Supabase pattern. |
| D3 | Use **`@supabase/ssr` `createBrowserClient`** (cookie session, PKCE) rather than bare supabase-js localStorage. | Same API today; lets a later server function (e.g. email digests, SSR "signed in" shell) read the session from cookies without a rewrite. |
| D4 | **No secret / service_role key anywhere in the app.** Account deletion is a `security definer` RPC (`delete_my_account`). | Nothing secret to leak in the repo or a Worker env. |
| D5 | Put `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` in **`.env.local`** (git-ignored by the existing `*.local` rule); commit only `.env.example`. | Both are public by design (RLS is the guard). Vite inlines `VITE_*` values at build time, so committing them makes every build work with no dashboard config. |
| D6 | Client factory **returns `null` when env is missing** → app runs exactly as today (guest only, Sign-in hidden). | Branch stays buildable/working at every commit, even before Supabase is configured. |
| D7 | **Email auth = email + password** with confirmation email and "Forgot password". Magic link not offered in v1. | Matches "an email form"; works with any inbox; one less flow to test. Easy to add later. |
| D8 | Email links use **`token_hash` templates → `/auth/confirm`** (verifyOtp), not the default `{{ .ConfirmationURL }}`. | Default PKCE links only work in the browser that started sign-up; token_hash works when the mail is opened on a phone. |
| D9 | **Merge on first sign-in per device:** union of guest saved/starred/recent into the account; preferences: if the account's `prefs` is still `{}` (trigger default, never saved) upload the guest prefs + theme + offsets, otherwise the account wins. | No silent data loss; deterministic; easy to test as a pure function. |
| D10 | **Sign-out** clears synced lists (`west.saved`, `west.recent`) from the device but keeps theme/prefs. | Shared computers shouldn't show the previous person's saved list; keeping the look avoids a jarring flash. |
| D11 | Writes are **optimistic** (update UI, then Supabase), revert + toast on error. No offline queue in v1. | Matches current instant UI; offline sync is out of scope. |
| D12 | Starring **implies saved**. Unsaving removes the star. Stars show as a "Starred" group pinned above the closing-date groups on Saved. | One table, one mental model ("saved, and some are important"). |
| D13 | **No keep-alive for now.** Free projects pause after ~7 days of no use; unpause with one click in the dashboard. `rpc/ping` stays in the schema so a keep-alive can be added once the project is deployed. | Local-only project: nothing runs on a schedule that could ping it. |
| D14 | **Built-in Supabase mailer for now** (works for your own Supabase-account email and for users you add by hand). Custom SMTP (Resend free tier) is deferred until the site is deployed to real users. | Supabase's built-in mailer only delivers to project team members and is heavily rate limited; real users need custom SMTP. |

### Rejected alternatives

- **Storing user data in D1 + own auth** — would need password hashing, sessions, OAuth and email
  sending in the Worker. Supabase does all of it for $0.
- **Magic link only** — simpler, but every sign-in costs an email, and the built-in mailer allows only a few per hour.
- **Syncing location** — city-level would be harmless, but nothing needs it across devices yet.

## 3. Free-tier limits that matter

| Limit (Supabase Free) | Our expected use |
|---|---|
| 50,000 monthly active users | far below |
| 500 MB database | a saved row is ~200 B; 1,000 users × 200 saved ≈ 40 MB |
| Project pauses after ~1 week idle | restore from the dashboard (D13) |
| 2 free projects per account | one used |
| Built-in email: team members only, few per hour | fine for local testing (D14) |
| Google OAuth: free; consent screen in "Testing" allows only listed test users | keep it in "Testing" and add your own Gmail(s) as test users; publishing is only needed when strangers should sign in |

## 4. Security checklist

- RLS on every table; `anon` revoked; owner check uses `(select auth.uid())` (cached per query).
- `profiles.email` and `auth_provider` are not client-writable (column grants).
- Triggers and RPCs are `security definer` with `set search_path = ''`.
- Redirect targets after login pass through `safeRedirect()` (`src/lib/onboarding.ts`) — same-site
  paths only, so `/login?redirect=//evil.com` can't bounce users away.
- Supabase **Redirect URLs allow-list** contains only the localhost dev ports (no production origin exists yet).
- Sign-up responses never reveal whether an email is registered (Supabase returns an obfuscated
  user; UI always says "Check your inbox").
- Optional hardening (later): Cloudflare Turnstile CAPTCHA on the email form (free, natively
  supported by Supabase Auth).

## 5. Sources

Supabase docs: Auth with Google, Server-side auth (`@supabase/ssr`), Email templates
(`token_hash`), Custom SMTP, RLS performance (`select auth.uid()`), Managing user data
(profiles trigger), Free-plan pausing. Google Cloud: OAuth consent screen, OAuth client IDs.
