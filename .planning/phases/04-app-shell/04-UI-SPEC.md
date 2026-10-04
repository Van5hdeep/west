---
phase: 4
slug: app-shell
status: draft
shadcn_initialized: true
preset: none
created: 2026-10-04
---

# Phase 4 — UI Design Contract: App Shell

> Inherits `01-UI-SPEC.md`. Follows the app theme (Night default / Day).

---

## Layout

```
┌──────────────┬──────────────────────────────────────────────────────┐
│ WEST (wordmark) │  ☰  Explore            [ Search hackathons…  ⌘K ]  ☾  ♡ 3 │  top bar 64px, sticky, bg = background/80 + blur
│ [Search  ⌘K]  ├──────────────────────────────────────────────────────┤
│ DISCOVER      │                                                      │
│ ◎ Explore     │                 <Outlet/> (max-w 1280, px 32)         │
│ ⏱ Closing soon│                                                      │
│ ↗ Trending    │                                                      │
│ BROWSE        │                                                      │
│ ▤ All         │                                                      │
│ ⌖ In India    │                                                      │
│ 🌐 Worldwide   │                                                      │
│ ◉ Online      │                                                      │
│ ₹ Free        │                                                      │
│ ✦ Themes ▸    │                                                      │
│ EVENTS  Soon  │                                                      │
│ LIBRARY       │                                                      │
│ ♡ Saved   3   │                                                      │
│ ↺ Recent      │                                                      │
│ WEST          │                                                      │
│ ⚙ Settings    │                                                      │
│ ? Help        │                                                      │
│ ⓘ About       │                                                      │
│ ┌──────────┐  │                                                      │
│ │● 421 open│  │  Index status card                                    │
│ │ 2h ago   │  │                                                      │
│ └──────────┘  │                                                      │
│ (G) Guest  Sign in·Soon │                                            │
└──────────────┴──────────────────────────────────────────────────────┘
```

| Element | Spec |
|---|---|
| Sidebar width | 264 px expanded / 72 px icon rail; bg `--surface`; right hairline `--border` |
| Group label | Geist 12/500 uppercase, tracking 0.08em, muted, 24 px top margin |
| Item | 40 px tall, radius 10, icon 18 px + label Geist 14/500; hover bg `--secondary`; active: bg `--signal-soft`, 3 px left indicator bar in `--signal`, label `--foreground` |
| Count badge | Geist Mono 12, pill, `--secondary` bg |
| Soon badge | Geist 11/500, pill, `--iris-2` at 18 % bg, text `--iris-2`; item text muted; item still clickable → coming-soon screen |
| Themes submenu | Collapsible (Radix), indented 28 px, items 34 px |
| Index status card | `--card`, radius 14, 16 px padding; mono count 20 px; health dot 8 px |
| Top bar | 64 px; search pill 40 px, min 280 px, max 480 px; icon buttons 40 px |
| Mobile | Sidebar → Sheet from left, 300 px; top bar shows ☰ + wordmark + search icon |

---

## Command Palette

| Element | Spec |
|---|---|
| Container | Dialog 640 px wide, radius 16, `--card`, shadow-2; mobile full-width top sheet |
| Input | 52 px, Geist 16, leading search icon, Esc hint |
| Groups | "Hackathons", "Quick filters", "Pages", "Actions"; group label as sidebar group label |
| Hackathon row | Title (Geist 14/500) · organizer + closing countdown (Geist Mono 12, muted) |
| Empty | "No matches for “{query}”. Try a city, organizer or theme." |

---

## Coming-soon screen (`/soon/$feature`)

Centered, max 520 px: icon in a 56 px circle (`--iris-2` soft), heading "{Feature} is on its way"
(Unbounded 28), body per 01 copy contract, two buttons: primary "Back to Explore", ghost
"See what works today" (→ /help#getting-started). Features: accounts, notifications, community,
conferences, meetups, workshops, contests, submit-event.

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Search trigger | "Search hackathons…" |
| Index status card | "{n} open" / "Updated {relative}" |
| Guest row | "Guest" · "Sign in" + Soon |
| Sidebar collapse tooltip | "Collapse sidebar (⌘B)" |
| Redirect notice | none (silent) |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | sidebar, sheet, command, dialog, tooltip, collapsible, badge | not required |

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS

**Approval:** pending
