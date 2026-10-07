# WEST — UI/UX Redesign

## What This Is

WEST is a hackathon discovery index. A crawler (Unstop, Devfolio, Devpost, MLH, lablab.ai, Reskilll,
AngelHack, plus web discovery of company sites and news) keeps ~420 open hackathons in Cloudflare D1, with
location, fee and type filters, expiry-aware ordering and cross-source merging.

This milestone is a **complete visual and interaction redesign**, not a reskin: a cinematic landing page built
around a spinning Earth, and a new app experience (sidebar shell, trending banner, full listing, saved,
settings, help, about).

## Core Value

A student or developer opens WEST and, within seconds, sees every open hackathon that matters to them,
ordered by when it closes, in an interface that feels as ambitious as the events it lists.

## Context

- **Stack (fixed):** TanStack Start + React 19, Tailwind CSS v4 (tokens in `src/styles.css`), shadcn/ui
  (Radix) components in `src/components/ui`, lucide-react icons, TanStack Query. Deployed on
  Cloudflare Workers (Nitro `cloudflare-module` build, `wrangler.app.jsonc`); Lovable was removed 2026-10-06.
- **Already installed and reusable:** `ogl` (WebGL, used by `SideRays.tsx`), `cmdk` (command palette),
  `embla-carousel-react` (carousel), `vaul` (drawer), `sonner` (toasts), `recharts`.
- **Data layer (keep as is):** `src/lib/api.ts` (`searchOpportunities`, `fetchCrawlerStatus`,
  `fetchSources`, `fetchOpportunity`), `src/lib/opportunities.ts` (`filterOpportunities`, sort options
  `Closing Soon | Newest | Biggest Prize`), `src/lib/event-facets.ts` (`closingDate`, `isExpired`,
  `HACKATHON_THEMES`, `LOCATION_SCOPES`, `FEE_OPTIONS`), `src/lib/saved-store.tsx` (saved ids + reminder
  offsets in localStorage).
- **No auth, no user database** in milestone 1. Milestone 2 (2026-10-06) adds optional Supabase accounts
  — see "Milestone 2" below.
- **Budget:** $0. Only free, client-side or already-available services.

## Requirements

See `REQUIREMENTS.md`.

## Constraints

- Keep every existing data capability working (filters, expiry, sources status, event detail, saved).
- Respect `prefers-reduced-motion` everywhere; the globe and scroll story must have a static fallback.
- Landing LCP ≤ 2.5 s on a mid-range phone over 4G; the globe loads after first paint.
- npm is the only package manager (`package-lock.json`); `bun.lock` and `bunfig.toml` were removed with Lovable.
- Keep the branch buildable after every plan.

## Key Decisions

| Decision | Rationale | Outcome |
|---|---|---|
| Dark, cinematic landing; dual-theme app (dark "Night" default, light "Day") | Reference 1 (dark green globe) for landing; references 2–3 (clean light help/settings) for app surfaces | Pending |
| Single accent: WEST green; iridescent gradient only on trending banner | 60/30/10 color discipline; reference 4's gradient used sparingly | Pending |
| Globe built with `ogl` + custom shader, not three.js | Already a dependency, ~30 KB vs ~600 KB | Pending |
| Earth rotates westward (surface moves right → left) and accelerates with scroll | Brand name WEST; user request | Pending — confirm direction (see STATE.md) |
| Logo used as CSS mask from `public/west-logo.png` | Keeps the current wordmark, lets it glow/recolor | Pending |
| `motion` (Framer Motion) for UI animation, `lenis` for smooth scroll on landing only | Declarative, SSR-safe, reduced-motion aware | Pending |
| Fonts: Unbounded (display), Geist (UI), Geist Mono (data) | Wide geometric display fits the wordmark; Geist is highly legible at small sizes | Pending |
| App lives under a sidebar layout at `/explore`; `/search` and `/discover` redirect | One shell for all app pages | Pending |

## Milestone 2: Accounts & Sync (Supabase)

Optional accounts via **Google** or **email + password**; the email is stored in `public.profiles`.
Signed-in people get saved + starred hackathons, settings, theme, reminder offsets and recently
viewed synced across devices. Guests keep today's localStorage behaviour. Hackathons stay in D1.

| Decision | Rationale | Outcome |
|---|---|---|
| Supabase (free) for auth + user data; D1 keeps events | Auth, OAuth, email and RLS for $0; no crawler changes | Pending |
| Browser → Supabase directly under RLS; no secret key in the app | Simplest; nothing secret in the repo | Pending |
| Signing in optional | Core value: useful within seconds | Pending — confirm (STATE.md Q1) |
| Starred = flag on saved events | One table, one mental model | Pending — confirm (STATE.md Q3) |
| URL + publishable key in git-ignored `.env.local`; `.env.example` committed | Project is local-only (not deployed); the values are public by design but there is no reason to commit them yet | Pending |

Details: `research/SUPABASE.md`. Manual steps: `SUPABASE-SETUP.md`.

---
*Last updated: 2026-10-06 after milestone 2 planning*
