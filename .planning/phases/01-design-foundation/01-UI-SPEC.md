---
phase: 1
slug: design-foundation
status: draft
shadcn_initialized: true
preset: none (existing components.json, new-york style)
created: 2026-10-04
---

# Phase 1 — UI Design Contract (shared by all phases)

> This is the design system for the whole redesign. Later phases' UI-SPECs reference it and only add
> phase-specific contracts.

---

## Design System

| Property | Value |
|----------|-------|
| Tool | shadcn (already initialized, `components.json`) |
| Preset | not applicable |
| Component library | Radix (via shadcn) |
| Icon library | lucide-react (1.75 px stroke, 16/18/20 px sizes) |
| Font | Unbounded (display), Geist (UI), Geist Mono (data) |
| Motion | `motion` v12; `lenis` on landing only |

---

## Spacing Scale

Declared values (multiples of 4):

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Icon gaps, inline padding |
| sm | 8px | Chip padding, compact gaps |
| md | 16px | Default element spacing, card inner gaps |
| lg | 24px | Card padding, section inner padding |
| xl | 32px | Layout gaps, sidebar padding |
| 2xl | 48px | Major section breaks in app |
| 3xl | 64px | Page-level spacing |
| 4xl | 96px | Landing section padding (desktop) |
| 5xl | 160px | Landing section separation (desktop) |

Exceptions: 2 px focus-ring offset; 1 px hairline borders.

Layout: app content max width 1280 px; sidebar 264 px expanded / 72 px collapsed; top bar 64 px;
mobile gutter 16 px, desktop gutter 32 px; card grid `minmax(300px, 1fr)` with 16 px gap.

---

## Typography

| Role | Font | Size | Weight | Line Height | Tracking |
|------|------|------|--------|-------------|----------|
| Display XL (landing) | Unbounded | clamp(56px, 11vw, 168px) | 300 | 0.95 | -0.04em |
| Display (page titles) | Unbounded | clamp(32px, 4vw, 48px) | 400 | 1.05 | -0.03em |
| Heading | Unbounded | 22px | 400 | 1.2 | -0.02em |
| Title (card) | Geist | 17px | 600 | 1.3 | -0.01em |
| Body | Geist | 15px | 400 | 1.55 | 0 |
| Body small | Geist | 13px | 400 | 1.5 | 0 |
| Label / eyebrow | Geist | 12px | 500 | 1.2 | 0.08em uppercase |
| Data | Geist Mono | 13px | 500 | 1.2 | 0 (tabular-nums) |

Rules: max 2 weights per screen besides display; never use Unbounded below 18 px; body text max 68ch.

---

## Color

Values in oklch (implement as CSS variables in `src/styles.css`, `:root` = Day, `.dark` = Night).

| Role | Night (default) | Day | Usage |
|------|-----------------|-----|-------|
| Dominant 60% `--background` | oklch(0.14 0.012 160) | oklch(0.985 0.004 95) | Page background |
| Secondary 30% `--surface` | oklch(0.18 0.014 160) | oklch(0.965 0.006 95) | Sidebar, panels |
| `--card` | oklch(0.205 0.014 160) | oklch(1 0 0) | Cards, popovers |
| `--border` | oklch(0.30 0.015 160 / 0.7) | oklch(0.90 0.006 95) | Hairlines |
| `--foreground` | oklch(0.96 0.01 150) | oklch(0.21 0.02 160) | Primary text |
| `--muted-foreground` | oklch(0.72 0.015 155) | oklch(0.50 0.015 160) | Secondary text (≥ 4.5:1) |
| Accent 10% `--signal` (WEST green) | oklch(0.86 0.21 140) | oklch(0.55 0.17 145) | See list below |
| `--signal-foreground` | oklch(0.18 0.03 145) | oklch(0.99 0 0) | Text on accent |
| `--signal-soft` | oklch(0.86 0.21 140 / 0.14) | oklch(0.55 0.17 145 / 0.10) | Active nav bg, chips |
| `--urgent` | oklch(0.70 0.19 25) | oklch(0.56 0.20 25) | Closing ≤ 3 days |
| `--warn` | oklch(0.82 0.15 80) | oklch(0.62 0.14 70) | Closing ≤ 10 days |
| `--ok` | = signal | = signal | Open |
| Destructive | oklch(0.65 0.22 25) | oklch(0.55 0.22 25) | Clear data, remove saved |
| `--iris-1/2/3` | oklch(0.55 0.18 300) / oklch(0.62 0.15 230) / oklch(0.70 0.14 170) | lighter (L +0.2, C −0.05) | Trending banner and event hero gradients only |
| `--glow` | oklch(0.86 0.21 140 / 0.55) | oklch(0.55 0.17 145 / 0.25) | Globe rim, wordmark glow |

Accent reserved for: primary CTA buttons, active sidebar item indicator, "Open"/live status dots, focus
ring, selected filter chips, progress indicators, the wordmark glow. Never for body text, borders of
regular cards, or decorative icons.

Glass (landing and banner only): `background: oklch(1 0 0 / 0.08)`, `backdrop-filter: blur(16px)`,
`border: 1px solid oklch(1 0 0 / 0.14)`, inner highlight `inset 0 1px 0 oklch(1 0 0 / 0.12)`.

---

## Radius & Elevation

| Token | Value | Usage |
|-------|-------|-------|
| `--radius` | 14px | Cards, inputs |
| radius-sm | 10px | Chips, small buttons |
| radius-pill | 999px | CTAs, search, tabs |
| shadow-1 | 0 1px 2px oklch(0 0 0 / 0.20) | Cards (Night); 0.06 in Day |
| shadow-2 | 0 12px 32px -12px oklch(0 0 0 / 0.45) | Hover/lift, popovers |
| shadow-glow | 0 0 0 1px var(--signal-soft), 0 8px 40px -8px var(--glow) | Focused/featured |

---

## Motion

| Token | Value | Usage |
|-------|-------|-------|
| `--dur-micro` | 150ms | Hover, press |
| `--dur-ui` | 250ms | Menus, tabs, drawers |
| `--dur-reveal` | 700ms | Landing reveals |
| `--ease-out` | cubic-bezier(0.22, 1, 0.36, 1) | Default |
| `--ease-in-out` | cubic-bezier(0.65, 0, 0.35, 1) | Scroll-linked tweens |

Primitives (`src/components/motion/`): `Reveal` (fade + 24 px rise, once, threshold 0.2), `Stagger`
(children 60 ms apart), `ParallaxLayer` (scroll-linked translateY, ±range prop), `TextReveal` (line-by-line
mask reveal for headings), `useReducedMotionSafe()`.

Reduced motion: no transforms; opacity transitions ≤ 150 ms; no autoplay; globe static.

---

## Components restyled in this phase

| Component | Contract |
|---|---|
| Button | Variants: `primary` (signal bg, pill, optional trailing square icon tile), `secondary` (card bg + border), `ghost`, `destructive`. Heights 36 / 44 px. |
| Input / search | 44 px pill, leading icon, `⌘K` hint chip on the right in app top bar |
| Card | `--card`, 1 px border, radius 14, shadow-1, hover: border → signal-soft + shadow-2 (150 ms) |
| Badge / chip | 24 px, radius-sm, Geist 12/500; status variants urgent/warn/ok |
| Focus ring | 2 px `--signal`, 2 px offset, on every interactive element |

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Primary CTA (global) | "Explore hackathons" |
| Secondary CTA | "How WEST works" |
| Coming-soon badge | "Soon" |
| Coming-soon screen heading | "{Feature} is on its way" |
| Coming-soon body | "This needs accounts, which WEST doesn't have yet. Everything else works without signing in." |
| Generic error | "Couldn't load hackathons. Check your connection and try again." + "Try again" button |

Voice: plain, confident, second person; no hype words ("revolutionary", "ultimate").

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | sidebar, command, tabs, switch, radio-group, accordion, select, sheet, drawer, tooltip, skeleton (all already present) | not required |
| Third-party | none | n/a |

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS

**Approval:** pending
