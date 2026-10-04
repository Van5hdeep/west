---
phase: 5
slug: explore
status: draft
shadcn_initialized: true
preset: none
created: 2026-10-04
---

# Phase 5 — UI Design Contract: Explore, Cards, Event Detail

> Inherits `01-UI-SPEC.md` and the shell from `04-UI-SPEC.md`.

---

## Explore layout (desktop, content width 1280)

```
Explore                                             (page title, Unbounded 32)
"421 open hackathons · updated 2h ago"              (Geist Mono 13 muted)

┌───────────────────────────── Trending banner (320px) ─────────────────────────────┐
│  iridescent mesh gradient                                                          │
│  TRENDING · DEVPOST                                         [♡]                    │
│  Nebius x NVIDIA Global AI Hackathon                                               │
│  Nebius · Closes in 26 days · Online · $50,000                                     │
│  [ View event ↗ ]                                         ‹  ● ○ ○ ○ ○ ○ ○ ○  ›    │
│  ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬ (3s progress)                                                   │
└────────────────────────────────────────────────────────────────────────────────────┘

All hackathons  421        [India ×] [Free ×]  Clear all        Sort: Closing soon ▾  [▦|☰]  [Filters]
┌─────────┐ ┌─────────┐ ┌─────────┐
│ card    │ │ card    │ │ card    │   grid minmax(300px,1fr), gap 16
└─────────┘ └─────────┘ └─────────┘
              [ Show more ]
```

Mobile: banner 420 px tall, text stacked; filters open as bottom drawer (vaul); one card per row.

---

## Event card v2 (grid)

| Zone | Spec |
|---|---|
| Container | `--card`, radius 14, padding 20, border hairline; hover lift 2 px + border `--signal-soft` |
| Top row | Countdown badge left (Geist Mono 12; urgent/warn/ok colors), source favicons right (16 px, overlapping −6 px) |
| Title | Geist 17/600, 2 lines max |
| Organizer | Geist 13 muted |
| Description | Geist 14 muted, 2 lines |
| Facts row | icons 14 px + Geist 13: mode · location (1 line, ellipsis) · fee ("Free"/"Paid"/hidden) · prize |
| Theme chips | max 2 + "+n" |
| Actions | footer row: save (icon button), calendar (icon button), "Open" link button right |

List view row: 72 px; countdown · title/organizer · mode · location · prize · actions.

---

## Event detail

| Zone | Spec |
|---|---|
| Back link | "← Back to Explore" (preserves previous params) |
| Hero | gradient band radius 24, padding 40; title Unbounded clamp(28px,4vw,44px); organizer; countdown blocks (4 × 88 px tiles: Days/Hours/Min/Sec, Geist Mono 36) — reference 4 |
| Actions | primary "Register on {source} ↗" (external, rel noopener), secondary save, add to calendar, share |
| Facts chips | 5 chips (location, mode, fee, prize, event dates) like reference 4 info chips |
| Body | 2 columns ≥ 1024 px: main (About, Themes & tech, Eligibility) + aside (All sources list with official badge, Index info "Indexed {relative} from {n} sources") |
| Similar | 3 cards, same first theme, closing soon |

---

## Color

Trending/hero gradient: `radial-gradient` blobs of `--iris-1`, `--iris-2`, `--iris-3` over `--card`, animated
`background-position` 18 s loop (paused in reduced motion). Text on gradient must keep ≥ 4.5:1 — add a
scrim `linear-gradient(90deg, oklch(0 0 0 / 0.55), transparent 70%)` in Night and white scrim in Day.

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Page subtitle | "{n} open hackathons · updated {relative}" |
| Banner eyebrow | "Trending · {source}" |
| Banner CTA | "View event" |
| Countdown badge | "Closes today" / "Closes in {n}d" / "Closes in {n}d {h}h" (< 3 d) / "Date not listed" |
| Fee | "Free" / "Paid entry" |
| Show more | "Show more ({remaining})" |
| Empty state heading | "No hackathons match these filters" |
| Empty state body | "Try removing “{last filter}” or switch to Worldwide." + button "Remove {last filter}" |
| Error | "Couldn't load hackathons. Check your connection and try again." + "Try again" |
| Calendar toast | "Calendar file downloaded" |
| Share fallback toast | "Link copied" |
| Detail primary CTA | "Register on {source}" |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | carousel (embla), select, toggle-group, drawer, sheet, skeleton, badge, tooltip | not required |

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS

**Approval:** pending
