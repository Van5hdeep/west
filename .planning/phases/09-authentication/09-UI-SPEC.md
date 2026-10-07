# Phase 9 UI Spec: The Auth Stage

**Status:** planned 2026-10-07 · **Depends on:** Phase 1 tokens, Phase 2 globe (`GlobeCanvas`), motion primitives

The sign-in and sign-up pages are not a form on a blank page. They are a **scene from the landing
page**: the same night sky, the same Earth rising from the bottom edge, the same WEST wordmark
sweeping in, with a glass card floating above the horizon. The globe reacts to what you do:
it turns as you type, spins up while you submit, and "lifts off" when you're in.

---

## 1. Routes and the shared stage

All auth screens live under one pathless layout route, so the globe and stars **stay mounted**
while you move between sign in, sign up and forgot password (no reload, no flash, smooth morphs).

| URL | File | Card content |
|---|---|---|
| `/login` | `src/routes/_auth/login.tsx` | Sign in |
| `/signup` | `src/routes/_auth/signup.tsx` | Create account |
| `/forgot-password` | `src/routes/_auth/forgot-password.tsx` | Send reset link |
| `/reset-password` | `src/routes/_auth/reset-password.tsx` | Choose a new password |
| `/auth/callback` | `src/routes/_auth/auth.callback.tsx` | "Signing you in…" (Google return) |
| `/auth/confirm` | `src/routes/_auth/auth.confirm.tsx` | "Confirming your email…" (email links) |
| — | `src/routes/_auth.tsx` | Layout: `<AuthStage>` + `<Outlet/>` inside the card slot |

Search params on every auth route: `redirect` (where to go after success; passed through
`resolveNext`, same name as `/welcome` uses). Switching between `/login` and `/signup` keeps it.

All auth routes: `<meta name="robots" content="noindex">`, title `Sign in — WEST` /
`Create your account — WEST` / etc. Always dark (`class="dark"` on the stage, like `/welcome`),
whatever the app theme is — the landing is always dark too.

## 2. Composition

### Desktop (≥ 1024 px)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ WEST (wordmark, small, links home)                       Back to Explore →   │  72 px header
│                                                                              │
│   Every open hackathon.                         ┌────────────────────────┐   │
│   Now on every device.          (display, L)    │  [ Sign in | Sign up ] │   │
│                                                 │  Welcome back.         │   │
│   ◉ Saved on every device   (glass chips,       │  ───────────────────── │   │
│      ◉ Star your shortlist   drifting)          │  [G Continue w/ Google]│   │
│   ◉ Deadline reminders                          │  ── or with email ──   │   │
│                                                 │  Email  [__________]   │   │
│                                                 │  Password [_______ 👁] │   │
│                                                 │  [   Sign in   →  ]    │   │
│                                                 │  Continue without acc. │   │
│ .  *   .    .  *    .    .   *    .    .   .    └────────────────────────┘   │
│      ___________________________________________________________             │
│   _/            the Earth's limb, glowing green horizon               \_     │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **Grid:** `max-w-[1280px]`, two columns `1fr / 440px`, gap 64 px, vertically centered in
  `min-h-[100svh]` minus header. Card column right-aligned.
- **Left column:** eyebrow `Your WEST account` (signal green), headline in Unbounded
  `clamp(36px, 4.6vw, 64px)`, weight 300, tracking −0.04em, two lines (TextReveal). Below it,
  three **benefit chips** (the hero's `FeatureChip` glass style, not links): Bookmark icon
  "Saved on every device", Star icon "Star your shortlist", BellRing icon "Deadline reminders".
- **Globe:** full-bleed behind everything, using the existing `GlobeCanvas` framing (horizon in
  the lower third). Poster `/globe/poster.webp` underneath as LCP + fallback.
- **Wordmark:** one large WEST wordmark (`WestWordmark glow`, `w-[min(520px,40vw)]`) sweeps in
  above the headline in the left column, like the hero. The header shows the small wordmark only
  on mobile, where the left column is hidden.

### Tablet (640–1023 px)
Single column, centered: big wordmark (`w-[min(420px,70vw)]`) → headline (1 line) → card
(max 440 px). Chips hidden. Globe horizon behind the bottom of the card.

### Mobile (< 640 px)
Header with small wordmark + "Skip" link. Card full width with 16 px gutters, starts ~120 px from
top. Headline hidden (card heading carries the message). Globe horizon visible below the card;
page scrolls if the keyboard covers it (`min-h-[100svh]`, no fixed heights, `pb-[30svh]` so the
card is never pinned under the keyboard). Inputs 16 px font (prevents iOS zoom).

## 3. The card

- Glass: `glass !bg-[oklch(0.14_0.012_160/0.78)]` + `rounded-[28px]` + `p-6 sm:p-8` + 1 px
  border `white/10` + inner top highlight (`inset 0 1px 0 white/6`). Soft green ambient shadow
  `0 30px 120px -40px oklch(0.86 0.21 140 / 0.35)`.
- `motion.div layout` so height changes (extra Name field, error banner, check-inbox view)
  animate instead of jumping (`layout` transition 0.35 s, ease `[0.22, 1, 0.36, 1]`).
- Width 100% up to 440 px.

### Card anatomy (sign up shown)

1. **Mode switch** (`ModeSwitch`): segmented control, two `Link`s styled as tabs —
   "Sign in" `/login`, "Create account" `/signup` — with a sliding pill (`motion layoutId="auth-mode-pill"`).
   `role="tablist"` is NOT used (they're navigation links); `aria-current="page"` on the active one.
2. **Heading** `Join WEST.` / `Welcome back.` (Unbounded 28 px, weight 400) + one-line sub
   (`text-[14px] text-muted-foreground`).
3. **Google button** — full width, height 48, white background, ink text, the 4-colour "G" as
   inline SVG, label "Continue with Google". Hover lifts 1 px; focus ring signal.
4. **Divider** — hairlines with "or with email" (`text-eyebrow`, white/50).
5. **Fields** (`AuthField`): label above input (no placeholder-as-label), 48 px tall pill
   inputs (existing `Input` + `h-12 bg-white/[0.04] border-white/12`), inline error under the
   field with a small AlertCircle icon.
   - Sign up: **Name**, **Email**, **Password** (+ strength meter + rule checklist)
   - Sign in: **Email**, **Password** (+ "Forgot password?" link right-aligned on the label row)
6. **Primary button** — existing `Button size="lg"` full width, trailing arrow tile;
   "Create account" / "Sign in". Pending: label → "Creating account…" / "Signing in…" and the
   trailing tile shows a spinning `LoaderCircle`.
7. **Footer** — "Continue without an account" (→ `redirect`) and a 12 px line: "By continuing
   you agree to how WEST handles data — [Privacy](/privacy)."

### Password field
- Eye / EyeOff toggle button inside the input's right edge, `aria-pressed`, label "Show password".
- Sign-up only: 3-segment strength bar under the field filling with `signal` as rules pass, and
  a compact checklist that ticks with a small scale-pop: `8+ characters` · `a letter` · `a number`.
  Shown after first keystroke (not on an empty form).

## 4. Motion storyboard

All easing `[0.22, 1, 0.36, 1]` (the landing's ease) unless noted. Durations in ms.

### 4.1 Entrance (first load of any auth route)
| t | What |
|---|---|
| 0 | Night background `oklch(0.08 0.01 160)`, horizon radial glow, `StarField` (no orbits) and the **poster** visible (static, LCP) |
| idle | `GlobeCanvas` lazy-loads (same `requestIdleCallback` pattern as `GlobeHero`); cross-fades over the poster in 300 |
| 0 → 900 | **Globe rise:** `setOffsetY` from +10% of stage height → 0, `setGlow` 0.6 → 1.2, `setScale` 0.96 → 1 |
| 150 → 1050 | **Wordmark sweep:** the hero's `clipPath` reveal (`inset(-80px calc((1-r)*100% - r*80px) -80px -80px)`), r 0 → 1 |
| 300 → 1100 | Headline lines slide up out of masks (TextReveal, 90 stagger) |
| 350 → 950 | **Card arrives:** y 24 → 0, opacity 0 → 1, `filter: blur(8px)` → none |
| 500 + 60·i | Card children stagger in (y 8 → 0, opacity) |
| 700 + 120·i | Benefit chips drift in from 40 px outward to rest, then idle-bob (y ±4 px, 6 s, sine, offset per chip) |

### 4.2 Ambient
- Globe idle speed **0.12 rad/s** westward (hero rest is 0.08; slightly livelier here).
- Pointer parallax (desktop, fine pointer only): star layers shift up to ±10 px / ±6 px opposite
  the cursor; chips ±4 px. One `pointermove` listener, rAF-throttled, motion values only.

### 4.3 Typing — "the world turns with you"
Every keystroke in any field adds `+0.12` to a speed boost (cap 0.8), decaying with τ = 0.13 s —
the exact mechanism `GlobeHero` uses for scroll velocity, extracted into a shared hook
`useSpinBoost(globeRef)`. Focusing a field raises glow to 1.35 (300 ms), blurring all fields
returns it to 1.2.

### 4.4 Switching Sign in ↔ Create account
- Navigation via `Link` (push, so Back works); layout stays mounted.
- Pill slides (layoutId, spring `stiffness 500 damping 40`).
- Heading + sub swap: old lines slide up out of their masks, new lines slide up in (220 + 280).
- **Name** field: `AnimatePresence` height 0 ↔ auto + opacity, 280; card `layout` absorbs it.
- Strength meter mounts/unmounts with the same height animation.
- Globe: a 400 ms nudge (`boost = 0.6`) — "the world turns to the other side".
- Values typed in Email/Password survive the switch (form state lifted into the layout via a
  small context, see 09-01 task 6).

### 4.5 Submitting
- Button pending state (above). Inputs `disabled`, Google button `disabled`.
- **Warp:** `setTargetSpeed(3.2)` (hero peak) and glow → 1.8 over 600; held while pending.

### 4.6 Error
- Globe settles: speed → 0.12, glow → 1.2 (800).
- Card **shake**: x `[0, -10, 10, -6, 6, -2, 0]` over 420 (skipped in reduced motion).
- Error banner slides down at the top of the form (`role="alert"`), destructive-tinted glass
  (`bg-[oklch(0.65_0.22_25/0.12)] border-[oklch(0.65_0.22_25/0.35)]`).
- Focus moves to the first invalid field, or to the banner for server errors.

### 4.7 Success → "lift-off" (sign in, Google return, email confirmed, password reset)
| t | What |
|---|---|
| 0 → 250 | Button tile swaps spinner → Check icon (scale pop) |
| 250 → 950 | Card: scale 1 → 0.96, opacity → 0, blur → 8 px |
| 250 → 950 | Wordmark + headline: the hero exit (scale 1 → 1.6, opacity → 0, blur → 8) |
| 250 → 950 | Globe: glow 1.8 → 0.4, dim → 0.5, offsetY → +8% (sinks), speed 3.2 → 0.4 |
| 950 | `navigate({ href: next, replace: true })` + toast "Signed in as {name or email}" |

Implemented as `stage.liftOff(): Promise<void>` so routes `await` it before navigating.

### 4.8 Check your inbox (after email sign-up / forgot password)
The card content morphs (AnimatePresence, `mode="popLayout"`) into:
- An **orbit illustration**: the landing's two faint orbit ellipses in miniature (120 px tall
  SVG), with a small glowing envelope icon travelling along the outer ellipse
  (CSS `offset-path` + `offset-distance` 0 → 100%, 6 s linear loop; static at 30% in reduced motion).
- Heading "Check your inbox", body "We sent a link to **{email}**. Open it on any device to finish."
- **Open Gmail** / **Open Outlook** button when the domain is `gmail.com` / `outlook.com`,
  `hotmail.com`, `live.com` (opens webmail in a new tab); otherwise hidden.
- **Resend email** with a 60 s countdown shown as a tiny circular progress ring around the
  button's icon; disabled while counting.
- "Use a different email" (back to the form, email field focused) and, for sign-up,
  "Already have an account? Sign in".
- `aria-live="polite"` region announces "Email sent to {email}".

### 4.9 Verifying (`/auth/callback`, `/auth/confirm`)
Card shows the orbit illustration with a pulsing dot + "Signing you in…" / "Confirming your
email…"; globe in warp. Success → lift-off. Failure → morph to the **link problem** state:
"This link has expired or was already used." + primary "Back to sign in" (+ "Send a new link" →
`/forgot-password` for recovery links).

### 4.10 Reduced motion, "Landing animation" off, or no WebGL
Uses `useLandingStatic()` for the globe (poster only, no canvas) and `useReducedMotionSafe()`
for UI: no parallax, bob, shake, warp or lift-off; mode switch and state changes are 150 ms
opacity cross-fades; the envelope sits still on its orbit. Everything stays fully usable.

## 5. Copy deck

| Where | Sign in | Create account |
|---|---|---|
| Left eyebrow | Your WEST account | Your WEST account |
| Left headline | Every open hackathon. / Now on every device. | same |
| Card heading | Welcome back. | Join WEST. |
| Card sub | Sign in to pick up your saved hackathons anywhere. | Save, star and get reminded — on every device. Free. |
| Primary | Sign in | Create account |
| Pending | Signing in… | Creating account… |
| Below form | Forgot password? (label row) | — |
| Footer | Continue without an account | Continue without an account |

Forgot password: heading "Reset your password.", sub "We'll email you a link to choose a new
one.", primary "Send reset link". Reset: heading "Choose a new password.", primary "Save password".

Field labels: "Name", "Email", "Password". Hints: Name "Shown on your account. You can change
it later." Errors: see 09-CONTEXT §6.

## 6. Accessibility
- Every input has a `<label>`; errors linked by `aria-describedby`, `aria-invalid` set.
- Autocomplete: `name`, `email` (`inputmode="email"`, `autocapitalize="none"`, `spellcheck=false`),
  `current-password` / `new-password`.
- Tab order: mode switch → Google → fields → primary → secondary links. Enter submits.
- Focus visible everywhere (`outline-signal`); contrast ≥ 4.5:1 on the glass card (white/80 body).
- Live regions for status and errors; the canvas and stars are `aria-hidden`.
- Touch targets ≥ 44 px; works at 200% zoom and 320 px width.
- No time limits except the resend cooldown, which is announced.

## 7. Entry points elsewhere in the app (visible changes outside /login)

| Where | Change |
|---|---|
| `LandingNav` | "Sign in" ghost link (white/75) left of "Explore hackathons"; when signed in, a 32 px avatar that links to `/explore` |
| `AppSidebar` footer | `AccountMenu` replaces the "Guest · Sign in · Soon" stub (states in 09-CONTEXT §8) |
| `CommandPalette` | "Sign in" / "Create account" (guest), "Account settings" / "Sign out" (signed in) |
| Saved page | Guest nudge card when ≥ 3 saved: "Keep these on every device — Create a free account" (dismissible) |
| Settings → Account | Phase 11 |

## 8. Components to build

| File | Purpose |
|---|---|
| `components/auth/AuthStage.tsx` | Background, poster, lazy `GlobeCanvas`, StarField, horizon glow, wordmark sweep, left column, chips, parallax; provides `AuthStageContext` |
| `components/auth/use-auth-stage.ts` | `{ boost(n), focus(on), warp(), settle(), liftOff(): Promise<void>, staticMode }` |
| `components/landing/use-spin-boost.ts` | Shared decay boost (extracted from `GlobeHero`, which then uses it too) |
| `components/auth/AuthCard.tsx` | Glass card, `layout`, shake controller (`useAnimate`) |
| `components/auth/ModeSwitch.tsx` | Sign in / Create account pill links |
| `components/auth/GoogleButton.tsx` | Google button + inline G SVG |
| `components/auth/AuthField.tsx` | Label + input + hint + error wiring |
| `components/auth/PasswordField.tsx` | Show/hide, strength meter, checklist |
| `components/auth/EmailAuthForm.tsx` | Sign in / sign up form (react-hook-form + zod) |
| `components/auth/ForgotPasswordForm.tsx`, `ResetPasswordForm.tsx` | Recovery forms |
| `components/auth/CheckInbox.tsx` | Orbit envelope, webmail button, resend countdown |
| `components/auth/AuthStatus.tsx` | Verifying / link-problem states |
| `components/auth/GoogleG.tsx` | The coloured G mark |
| `components/shell/AccountMenu.tsx` | Sidebar account menu |
