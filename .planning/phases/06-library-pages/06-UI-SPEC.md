---
phase: 6
slug: library-pages
status: draft
shadcn_initialized: true
preset: none
created: 2026-10-04
---

# Phase 6 — UI Design Contract: Saved, Settings, Help, About

> Inherits `01-UI-SPEC.md` and the shell.

---

## Settings (reference 3)

```
← Back to Explore
Settings                                                     (Unbounded 32)
[Account·Soon] [Appearance] [Notifications] [Privacy & data] [Preferences]   (pill tab bar, scrollable; Select on < 640px)
────────────────────────────────────────────────────────────────
Theme                                   ( ) Night   ( ) Day   ( ) System     ← radio cards 160×110 with mini previews
Choose how WEST looks on this device.
────────────────────────────────────────────────────────────────
Density                                 [Comfortable | Compact]
────────────────────────────────────────────────────────────────
```

| Element | Spec |
|---|---|
| Row | 2 columns ≥ 768 px: left 320 px (label Geist 14/600 + description Geist 13 muted), right controls; rows separated by hairline, 24 px vertical padding |
| Controls | shadcn Switch, RadioGroup (cards for theme), ToggleGroup (density), Select (defaults) |
| Destructive actions | `destructive` ghost buttons; confirm with AlertDialog: title "{Action}?", body states exactly what is deleted, confirm button "{Action}" |
| Saved feedback | sonner toast "Saved" on each change (debounced 600 ms) |
| Soon panel (Account) | card with lock icon, heading "Accounts are on their way", list of planned features, disabled inputs at 50 % opacity |

## Help & Support (reference 2)

| Element | Spec |
|---|---|
| Hero | centered; "How can we **help** you?" Unbounded clamp(32px,5vw,52px); underline: 6 px accent stroke SVG under "help" |
| Search | 52 px pill, max 560 px, trailing circular 40 px accent button |
| Topic cards | 5 cards, 180 px min width, line icon 32 px in accent, title Geist 15/600, 2-line description; Community card has Soon badge |
| FAQ | Accordion grouped by topic; heading Unbounded 22; item trigger Geist 15/500; answers Geist 15 body with links |
| Contact cards | 3 cards at bottom (Report missing hackathon · Soon, Contact support · Soon, Index status → /sources) |
| Search empty | "No answers for “{q}”." + "Browse all topics" link |

## Saved

| Element | Spec |
|---|---|
| Header | "Saved" + count; actions: "Add all to calendar", "Export JSON" (secondary) |
| Closed note | inline info banner (muted) with "Clear closed" |
| Groups | Heading Geist 13/600 uppercase with count; uses EventRow (list) by default, toggle to grid |
| Empty | Heading "Nothing saved yet" · body "Tap the heart on any hackathon to keep it here. Saved events stay in this browser." · CTA "Explore hackathons" |

## About

| Element | Spec |
|---|---|
| Hero | Unbounded 44 "A map of every open hackathon." + one paragraph |
| Pipeline | 4 step cards connected by a line that draws with scroll (Crawl → Understand → Merge → Expire), each with a mono stat |
| Stats | 3 mono stat tiles (open events, sources, last crawl) |
| Sources grid | favicon + name + region + events |
| Principles | 3 short blocks |
| Credits | small print incl. globe data attribution |

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Privacy statement | "WEST has no accounts. Your saved events, preferences and recently viewed list live only in this browser. Clearing your browser data removes them." |
| Location note | "Your location is used only when you press “Use my location”. We send the coordinates to OpenStreetMap to find your city and don't store them." |
| Reset confirm | "Reset all preferences?" / "Theme, density, defaults and reminders go back to their original settings. Saved events are kept." / "Reset preferences" |
| Clear saved confirm | "Clear saved hackathons?" / "This removes all {n} saved hackathons from this browser. This can't be undone." / "Clear saved" |
| Export | "Export my data" → file `west-data-{date}.json`, toast "Your data was downloaded" |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | tabs, radio-group, switch, toggle-group, select, alert-dialog, accordion, input | not required |

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS

**Approval:** pending
