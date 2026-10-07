# Milestone 2 Verification (executed 2026-10-07)

Everything below ran on the local dev server against the real Supabase project
(`wsflsmglqxfizwnpjthz`). Nothing is deployed or pushed; nothing is committed.

## Automated

| Check | Result |
|---|---|
| `npx tsc --noEmit` | clean |
| `npm test` | 124 / 124 pass (was 84; +40: redirect safety, error map, schemas, merge planner, local format, Supabase call shapes via a fake client, starred grouping) |
| `npx eslint src tests` | 0 errors (26 warnings, all the pre-existing fast-refresh kind) |
| `npm run build` | passes, with and without `.env.local` |

## Verified live (browser + real Supabase)

| Area | What was checked | Result |
|---|---|---|
| Project | Schema installed (`rpc/ping` = ok); signed-out read of `profiles` denied (42501); Google + email providers on; confirm-email on | pass |
| Google | Button reaches `accounts.google.com`; authorize endpoint points at the Supabase callback with the project client id | pass up to Google's own sign-in screen |
| Email sign-in | Wrong password → banner "Email or password is incorrect." (real round trip), globe settles, card shakes | pass |
| Validation | Empty sign-up shows per-field errors, focus goes to Name; strength meter + checklist react as you type | pass |
| Mode switch | /login ↔ /signup: pill slides, Name field grows in, heading swaps, no reload | pass |
| Link problems | `/auth/confirm?type=recovery&token_hash=bogus` → real `verifyOtp` failure → "This link has expired" + "Send a new link" | pass |
| Layouts | Desktop 1280 and mobile 375 (no horizontal overflow); reduced motion unmounts the globe canvas | pass |
| Guest data | Save + star writes `west.saved` v2 (owner null, star implies saved); Saved page shows pinned Starred group, All/Starred toggle, sync nudge | pass |
| Signed-in UI | With an injected local session: sidebar "Account menu for Asha Verma", full Account tab (profile, change email/password, digest, sessions, delete) | pass |
| Failed sync | The injected session is rejected by the server (PGRST301): warning logged, **guest saves and stars untouched** | pass |
| Copy | No "WEST has no accounts" text left anywhere in `src` | pass |

## NOT verified (needs you, a real signed-in session)

I cannot sign in as a person (no passwords, Google login, or inbox access), and Supabase's
built-in mailer will not email addresses outside your own team. So these have only unit-test
and code-review coverage:

1. Google round trip back to `/auth/callback` and the lift-off animation.
2. Email sign-up → confirmation email → `/auth/confirm` → signed in (use your Supabase-login email).
3. Forgot password → email → `/reset-password`.
4. Real sync: save/star/settings/theme/recent on one browser appearing in another; guest data
   merged into the account on first sign-in; sign-out clearing the lists.
5. Account actions: name edit, email change, password change, digest switch, sign out everywhere,
   delete account (use a throwaway account).
6. `08-RLS-CHECK.sql` (needs two real user ids).

Suggested order (about 15 minutes): see "Try it yourself" in the final message of the session.

## Deviations from the specs

- Tablet width uses the mobile layout (small wordmark in the header, no left column) instead of a
  separate tablet layout.
- The card does not blur while fading (a CSS filter on a parent disables the glass backdrop blur);
  it fades and slides instead.
- The globe is calmed with a gradient overlay rather than the shader `dim` value, so the poster and
  the live canvas match.
- Merge uses an **owner tag** (`west.saved` has `owner`, `west.recent.owner`) instead of a
  `west.merged.<uid>` marker: only guest-owned data is merged, an account cache is replaced.
- Reminder offsets, theme and preferences share one sync request (`syncPreferences`), which also
  decides "adopt this device vs adopt the account" from whether `prefs` is still `{}`.

## Known limits

- Email digests are stored as an opt-in only; nothing sends them yet.
- Supabase's built-in mailer is limited to your own address and a few mails an hour until custom
  SMTP is set up (needs a domain).
- Free Supabase projects pause after ~7 idle days; restore from the dashboard.
