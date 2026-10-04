---
phase: 3
slug: landing-showcase
status: draft
shadcn_initialized: true
preset: none
created: 2026-10-04
---

# Phase 3 — UI Design Contract: Capability Showcase

> Inherits `01-UI-SPEC.md`. Night grading. Each scene: eyebrow pill → display heading (Unbounded 400,
> clamp(32px, 5vw, 64px)) → one body line (Geist 17, muted, max 52ch) → visual → text link "→".

---

## Scenes

| # | id | Height | Visual | Scroll choreography |
|---|---|---|---|---|
| 1 | `#live` | 160vh | Giant mono counter (Geist Mono, clamp(80px, 14vw, 200px)) with green glow; ticker of latest indexed titles beneath | Counter rolls 0 → indexed as the scene pins; ticker drifts left continuously (paused in reduced motion) |
| 2 | `#sources` | 200vh | Small wireframe globe (CSS/SVG, not WebGL) with 8 source badges on 2 orbits; badge = favicon + name + count + health dot | Orbits rotate with scroll (±60°); badges fade in staggered |
| 3 | `#radar` | 160vh | Circular radar (SVG) with sweeping arm; company names appear as blips when the arm passes | Arm angle = scroll progress × 360°; blips pulse once |
| 4 | `#filters` | 200vh | Left: filter chips; right: stack of 5 real event cards | Chips activate one by one (India → Free → AI / ML); card stack reshuffles to matching events; live count beside each chip |
| 5 | `#closing` | 250vh | Horizontal rail of 8 soonest-closing event cards with countdown | Vertical scroll translates the rail −70 % |
| 6 | `#merge` | 160vh | Two source cards (Devpost, MLH) | Cards slide together (x ±40 % → 0), overlap, cross-fade into one merged card with both badges |
| — | `#cta` | 100vh | Display line + CTAs over dimmed globe silhouette | Line uses TextReveal |
| — | footer | auto | Wordmark + link columns | none |

Background continuity: a fixed, low-opacity (12 %) globe line-art SVG behind all scenes, rotating
`progress × 90°` across the whole Act 2.

Mobile (≤ 768 px): scenes shorten by 40 %; scene 4 stacks chips above cards; scene 5 rail shows 1.2 cards per
viewport.

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Scene 1 eyebrow / heading | "Live index" / "{n} open hackathons, right now." |
| Scene 1 body | "WEST checks every source every three hours. Closed events disappear on their own." |
| Scene 2 | "Every source" / "Eight places. One list." / "Unstop, Devfolio, Devpost, MLH, lablab.ai and more — plus the open web." |
| Scene 3 | "Company radar" / "Launches don't slip past." / "We watch company event pages and the news, so a new NVIDIA or Google hackathon shows up without you hunting for it." |
| Scene 4 | "Filters that matter" / "India or worldwide. Free or paid. AI or Web3." / "Narrow 400+ events to the ones you can actually join." |
| Scene 5 | "Closing soon" / "Sorted by the deadline you can't miss." / "Every list starts with what closes next." |
| Scene 6 | "One listing, every source" / "Same hackathon, listed twice? You'll see it once." / "Duplicates across platforms merge, and every link stays." |
| Links | "Browse closing soon →", "See all sources →", "Explore company hackathons →", "Try the filters →", "Open Explore →" |
| CTA | "Find your next hackathon." · primary "Explore hackathons" · secondary "How WEST works" |
| Data loading | Skeleton bars; counter shows "—" |
| Data error | Scene still renders with copy; counters show "400+" fallback; no error banners on landing |

---

## Color

Accent green only on: counter glow, health dots, active filter chips, countdown digits < 3 days (urgent
red instead), CTA. Merged card badge outline uses `--iris-2`.

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | badge, card (restyled) | not required |

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS

**Approval:** pending
