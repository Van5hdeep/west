# Phase 9 Context: Authentication Spec (Google + Email/Name/Password)

**Updated:** 2026-10-07 · UI: `09-UI-SPEC.md` · Storage: `../10-user-data-sync/10-STORAGE-SPEC.md`

## 1. Goal
Anyone can create a WEST account with **Google** or with an **email form (name, email,
password)**, confirm the email, sign in, reset a forgotten password and sign out. Name and email
are stored in `public.profiles`. Signing in is never required to use WEST (decision D1).

## 2. Verified project facts (probed 2026-10-07 with the publishable key)

| Check | Result |
|---|---|
| `POST /rest/v1/rpc/ping` | `"ok"` → schema from 08-SCHEMA.sql is installed |
| `GET /rest/v1/profiles` as anon | `42501 permission denied` → anon revoke + RLS work |
| `GET /auth/v1/settings` | `google: true`, `email: true`, `disable_signup: false`, `mailer_autoconfirm: false` (confirm email ON) |
| `GET /auth/v1/authorize?provider=google` | 302 to Google with a client id and `redirect_uri=https://wsflsmglqxfizwnpjthz.supabase.co/auth/v1/callback` |
| `.env.local` | created, git-ignored (`*.local`) |

Not checkable from outside (verify during 09 manual tests): Redirect URLs allow-list, email
templates using `{{ .RedirectTo }}?token_hash=…`, Google test users.

**Env naming:** the user supplied `NEXT_PUBLIC_*` names (Next.js convention). This is a Vite app:
only `VITE_*` variables reach the browser, so `.env.local` uses `VITE_SUPABASE_URL` and
`VITE_SUPABASE_PUBLISHABLE_KEY` with the same values.

## 3. Supabase client (from Phase 8)
`getSupabase()` → `createBrowserClient<Database>(url, key)` from `@supabase/ssr`:
- `flowType: "pkce"` (default), `detectSessionInUrl: true` (default), `autoRefreshToken: true`,
  `persistSession: true`, cookie storage (`sb-wsflsmglqxfizwnpjthz-auth-token`, chunked).
- `null` on the server and when env is missing → `status: "disabled"`.
- Only the browser ever talks to Supabase. No server function uses it in this milestone.

## 4. Routes and guards (layout `_auth`, see UI spec §1)

| Route | Guard |
|---|---|
| `/login`, `/signup`, `/forgot-password` | If `status === "signed-in"` → `navigate(resolveNext(redirect), replace)`. If `disabled` → card shows "Accounts aren't set up on this copy of WEST" + Explore link |
| `/reset-password` | Needs a session from a recovery link; without one → link-problem state with "Send a new link" |
| `/auth/callback` | none (it creates the session) |
| `/auth/confirm` | none (it creates the session) |

Guards run in `useEffect` after `status` leaves `loading` (auth is client-only; SSR renders the
stage with the card in a neutral skeleton state so there's no hydration mismatch).

`resolveNext(value, origin)`: same-site path via `safeRedirect`, or absolute URL with the same
origin → its path; never `/login|/signup|/forgot-password|/reset-password|/auth/*`; default
`/explore`. The `/welcome` onboarding still runs afterwards on first visit (Explore's own guard).

## 5. Flows (exact calls)

### 5.1 Google
1. Click → `stage.warp()`, button pending.
2. `auth.signInWithOAuth({ provider: "google", options: { redirectTo: origin + "/auth/callback?redirect=" + encodeURIComponent(next), queryParams: { prompt: "select_account" } } })`
   → browser leaves to Google. (If it returns an error instead: settle + banner.)
3. Google → Supabase callback → `http://localhost:<port>/auth/callback?code=…&redirect=…`.
4. The client's `detectSessionInUrl` exchanges the code during initialisation. The route does
   `const { data } = await auth.getSession()` (which awaits initialisation):
   - session → `refreshProfile()` → `stage.liftOff()` → `navigate(resolveNext(redirect))` + toast "Signed in as {name}".
   - URL has `error`/`error_description` → link-problem state with mapped message.
   - neither → link-problem "Sign-in didn't complete. Try again."
5. Never call `exchangeCodeForSession` manually (would race the automatic exchange; codes are single-use).
6. **Must start and finish on the same origin/port** (the PKCE verifier lives in that origin's cookie).

### 5.2 Email sign-up (name, email, password)
1. Validate (zod): name 1–80 chars after trim; email; password 8–72, ≥ 1 letter, ≥ 1 digit.
2. `rememberNext(next)` (localStorage `west.auth.next`, 1 h TTL).
3. `auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: origin + "/auth/confirm" } })`.
   The `handle_new_user` trigger copies `full_name` → `profiles.display_name`, email → `profiles.email`.
4. Outcomes:
   - `data.session` present (only if confirm-email is ever turned off) → lift-off.
   - `data.user` with `identities.length === 0` → the email already has an account. Show the
     same **Check your inbox** view (don't reveal it) but its secondary link reads
     "Already have an account? Sign in" prominently.
   - `data.user`, no session → **Check your inbox** (UI spec §4.8).
   - error → banner (map §6).
5. Resend: `auth.resend({ type: "signup", email, options: { emailRedirectTo: origin + "/auth/confirm" } })`, 60 s cooldown.

### 5.3 Email confirmation link
Mail link: `http://localhost:<port>/auth/confirm?token_hash=…&type=email` (template from setup).
1. Validate `type ∈ {email, signup, recovery, email_change}` and `token_hash` present, else link-problem.
2. Module-level once-guard (React StrictMode runs effects twice; a token is single-use).
3. `auth.verifyOtp({ token_hash, type })`:
   - `email`/`signup` → session → lift-off → `resolveNext(takeRememberedNext())` (falls back to `/explore` on another browser).
   - `recovery` → session → `navigate("/reset-password", replace)` (no lift-off; stage stays).
   - `email_change` → toast "Email updated" → `/settings?tab=account`.
   - error (`otp_expired`, already used) → link-problem; recovery adds "Send a new link".
Works in a different browser than the one that signed up (token_hash is not tied to a PKCE verifier).

### 5.4 Email sign-in
`auth.signInWithPassword({ email, password })`:
- ok → lift-off → `resolveNext(redirect)`.
- `email_not_confirmed` → banner "Confirm your email first" + inline **Resend confirmation** button (same resend call).
- `invalid_credentials` → "Email or password is incorrect." (never says which).

### 5.5 Forgot / reset password
1. `/forgot-password`: `auth.resetPasswordForEmail(email, { redirectTo: origin + "/auth/confirm" })`
   → always **Check your inbox** ("If an account exists for {email}, we sent a link."), even on
   unknown emails. Rate-limit errors are shown.
2. Link → `/auth/confirm?type=recovery` → `/reset-password`.
3. `/reset-password`: new password (+ strength UI) → `auth.updateUser({ password })` → lift-off →
   `/explore` + toast "Password updated". `same_password` error → "Choose a password you haven't used here."

### 5.6 Sign out
`auth.signOut()` (scope `local`) from AccountMenu / Settings; Settings also offers
`signOut({ scope: "global" })` ("Sign out everywhere"). After `SIGNED_OUT`: storage reset per
10-STORAGE-SPEC §6, toast "Signed out", stay on the page (Settings → Account goes to `/explore`).

### 5.7 Linking Google and email
Supabase links identities with the same **verified** email automatically → one user, one
profile. If someone signs up by email but never confirms and later uses Google with that email,
Supabase keeps the Google identity and drops the unconfirmed password; they can set one via
Forgot password. (Documented in FAQ, phase 11.)

## 6. Error map (`lib/auth-errors.ts`, keyed by `error.code`, fallback by status)

| Code / case | Message |
|---|---|
| `invalid_credentials` | Email or password is incorrect. |
| `email_not_confirmed` | Confirm your email first — check your inbox. [Resend] |
| `user_already_exists`, `email_exists` | (sign-up never shows this; see 5.2) |
| `weak_password` | That password is too easy to guess. Use 8+ characters with letters and numbers. |
| `same_password` | Choose a password you haven't used here. |
| `over_email_send_rate_limit` | We've sent too many emails for now. Try again in an hour, or continue with Google. |
| `over_request_rate_limit` | Too many attempts. Wait a minute and try again. |
| `otp_expired` | This link has expired or was already used. |
| `validation_failed` | Check the highlighted fields. |
| `signup_disabled` | New accounts are turned off right now. |
| network (`AuthRetryableFetchError`, status 0) | Can't reach WEST's account service. Check your connection. |
| anything else | Something went wrong. Please try again. (raw message logged to console in dev only) |

## 7. Built-in mailer reality (local project)
Supabase's default mailer delivers **only to addresses on the Supabase team** and ~2–4 mails/hour.
- Email sign-up end-to-end works with the user's own Supabase-login email.
- Other test accounts: create in Dashboard → Authentication → Users → Add user (Auto Confirm).
- The `over_email_send_rate_limit` message points to Google as the alternative.
- Custom SMTP is deferred until deployment (research D14).

## 8. AuthProvider (`lib/auth-store.tsx`)

```ts
type AuthStatus = "loading" | "guest" | "signed-in" | "disabled";
type AuthResult = { ok: true; needsConfirmation?: boolean; existing?: boolean }
                | { ok: false; message: string; code?: string };
useAuth(): {
  status; user: User | null; profile: ProfileRow | null;
  displayName: string;           // profile.display_name ?? email local-part
  signInWithGoogle(next: string): Promise<AuthResult>;
  signInWithPassword(email, password): Promise<AuthResult>;
  signUpWithPassword({ name, email, password }, next): Promise<AuthResult>;
  resendConfirmation(email): Promise<AuthResult>;
  sendPasswordReset(email): Promise<AuthResult>;
  updatePassword(password): Promise<AuthResult>;
  updateProfile(patch: { display_name?: string; email_digest?: boolean }): Promise<AuthResult>;
  signOut(scope?: "local" | "global"): Promise<void>;
  refreshProfile(): Promise<void>;
  onAuthChange(listener: (event: "signed-in" | "signed-out", user: User | null) => void): () => void;
}
```
- Server render + first client render: `loading`. In `useEffect`: no client → `disabled`;
  else `getSession()` → `signed-in`/`guest`, then `onAuthStateChange`.
- Event handling: `SIGNED_IN` (only when the user id changes — Supabase re-emits it on tab focus)
  → load profile, emit `"signed-in"`; `SIGNED_OUT` → clear, emit `"signed-out"`;
  `USER_UPDATED` → refresh user + profile; `TOKEN_REFRESHED` → nothing; `PASSWORD_RECOVERY` → ignore (handled by route).
- Profile load: `from("profiles").select("*").eq("id", uid).single()`; on `PGRST116` (row not
  there yet — trigger lag) retry once after 600 ms.
- `last_seen_at`: update at most once per day per device (`west.lastSeen.<uid>`).
- Never put `onAuthStateChange` callback work that calls Supabase synchronously inside the
  callback (supabase-js deadlock rule) — defer with `setTimeout(…, 0)`.
- Mounted in `__root.tsx` directly inside `QueryClientProvider`, **outside** Theme/Saved/Preferences
  providers so they can consume it (phase 10).

## 9. Security
- PKCE OAuth; session in first-party cookies; no tokens in localStorage or URLs we create.
- No secret / service_role key anywhere; Google client secret lives only in Supabase.
- RLS enforced server-side; client checks are UX only.
- Open-redirect safe `resolveNext` (tests); auth routes excluded as targets (no loops).
- Non-enumerating sign-up and forgot-password responses.
- Passwords never logged, never stored client-side; inputs `autocomplete` correct so password
  managers work.
- `noindex` on auth routes.

## 10. Out of scope
Data sync (phase 10), Account settings page + delete account (phase 11), magic links, other
providers, CAPTCHA, MFA.
