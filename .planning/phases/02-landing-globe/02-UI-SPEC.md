---
phase: 2
slug: landing-globe
status: draft
shadcn_initialized: true
preset: none
created: 2026-10-04
---

# Phase 2 — UI Design Contract: Landing Hero

> Inherits tokens, type, spacing and motion from `01-UI-SPEC.md`. The landing is always rendered in
> **Night** grading regardless of the app theme (cinematic by design); the nav's theme follows Night too.

---

## Layout (desktop 1440 × 900 reference)

```
┌───────────────────────────────────────────────────────────────┐
│ [WEST wordmark 96px]   How it works  Sources  About   [Explore hackathons ↗] │  nav 72px, transparent → glass after 40px scroll
│                                                               │
│        eyebrow: "Every open hackathon. One index."            │  Geist 12 uppercase, muted
│                                                               │
│            ( WEST wordmark appears here during scroll )       │  width min(78vw, 1100px)
│                                                               │
│   [chip]                 .-~~~~~~~-.               [chip]     │
│              [chip]   .'  GLOBE     '.     [chip]             │  globe radius ≈ 0.62 × viewport width (max 1100px)
│                     /  (top 60% shown) \                      │
│        [ Explore hackathons ↗ ]   scroll cue ↓                │
└───────────────────────────────────────────────────────────────┘
```

Mobile (390 × 844): nav = wordmark 72 px + menu button; globe radius ≈ 0.95 × width, center at 72 % height;
chips: 2 visible (others hidden); wordmark width 86 vw.

---

## Scroll Storyboard (hero height 320vh; p = hero scroll progress 0→1)

| p | Globe | Wordmark | Other |
|---|---|---|---|
| 0.00 | Spinning west at base 0.08 rad/s; camera at rest | hidden | Eyebrow + chips + CTA visible; scroll cue bobbing |
| 0.00–0.20 | Target speed eases to 0.6 rad/s; camera dolly-in 4 % | hidden | Chips drift outward 40–80 px and fade to 0; eyebrow fades; CTA fades |
| 0.20–0.45 | Target speed ramps to 3.2 rad/s (ease-in); rim glow intensity 1.0→1.8; grid line brightness ↑ | Mask sweep left→right reveals the logo (0 %→100 % clip), letter glow pulses once at 100 % | Star layers parallax upward 10 % / 20 % (speed-lines feel) |
| 0.45–0.65 | Hold at peak speed; slight motion-blur via shader smear along longitude (optional, perf-gated) | Holds; subtle breathing glow (scale 1.00↔1.01) | — |
| 0.65–0.85 | Speed eases back to 0.4 rad/s; globe sinks 8 % and dims 30 % | Exit: scale 1.0→1.6, opacity 1→0, blur 0→8 px | — |
| 0.85–1.00 | Globe fades to 20 % as Act 2 (Phase 3) slides up over it | gone | First Phase 3 section enters |

Scrolling backwards plays the timeline in reverse; speed always eases (spring stiffness 60, damping 20).
Scroll velocity boost: `+min(|v| / 2000, 1.0)` rad/s, decaying 400 ms.

---

## Components

| Component | File | Contract |
|---|---|---|
| `LandingNav` | `src/components/landing/LandingNav.tsx` | Transparent; after 40 px scroll gets `.glass` + hairline bottom; links: How it works (#how), Sources (#sources), About (/about); CTA primary pill "Explore hackathons" with ↗ tile |
| `GlobeHero` | `src/components/landing/GlobeHero.tsx` | 320 vh wrapper, sticky 100 vh stage; owns scroll progress → passes to globe via ref API |
| `GlobeCanvas` | `src/components/landing/globe/GlobeCanvas.tsx` | `ref` API: `setTargetSpeed(radPerSec)`, `setGlow(n)`, `setDim(n)`, `setOffsetY(px)`; lazy-loaded |
| `StarField` | `src/components/landing/StarField.tsx` | 2 layers of absolutely positioned SVG dots, deterministic seed (no hydration mismatch) |
| `FeatureChip` | `src/components/landing/FeatureChip.tsx` | `.glass`, radius 14, 12 px padding, 32 px icon circle, 2-line label (Geist 14/500); hover lifts 2 px |
| `HeroWordmark` | inside `GlobeHero` | `<WestWordmark glow>`; `clip-path: inset(0 calc((1 - r) * 100%) 0 0)` driven by reveal r |

---

## Color (landing-specific)

| Role | Value |
|---|---|
| Background | radial gradient: center-bottom oklch(0.20 0.04 150) → oklch(0.08 0.01 160) edges |
| Land | oklch(0.88 0.10 140) |
| Ocean | oklch(0.10 0.02 160 / 0.85) |
| Grid lines | oklch(0.86 0.21 140) at 35 % (land 60 %) |
| Rim / bloom | `--glow` |
| Wordmark | oklch(0.97 0.01 140) with `--glow` drop-shadows |

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Eyebrow | "Every open hackathon. One index." |
| Primary CTA | "Explore hackathons" |
| Scroll cue | "Scroll" |
| Chip 1 | "{indexed}+ open hackathons" (live; fallback "400+ open hackathons") |
| Chip 2 | "Closing-soon first" |
| Chip 3 | "Free & paid filters" |
| Chip 4 | "India + worldwide" |
| Fallback (no WebGL) | No message; poster shows silently |
| `aria-label` of canvas | "Animated globe spinning west" (canvas `aria-hidden` when decorative; heading carries meaning) |

Accessibility: the page's `<h1>` is visually-hidden text "WEST — every open hackathon in one index"
(the wordmark is decorative imagery); CTA reachable in first Tab press after nav.

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | none new | not required |

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS

**Approval:** pending
