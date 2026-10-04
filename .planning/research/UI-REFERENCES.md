# UI Reference Analysis

Four references supplied on 2026-10-04. What each contributes, and what we deliberately do not copy.

## 1. "Web3 Verse" — dark globe hero → **Landing hero**

| Take | Detail |
|---|---|
| Huge light-weight wide display type behind/over the globe | Our version: the WEST wordmark (current logo) instead of text, revealed by scroll |
| Earth as a half-sphere rising from the bottom, lit from behind | Camera framed so the globe's upper ~60% is visible; bright rim light at upper-left, green bloom |
| Continents as solid pale-green fills + triangulated wireframe grid | Shader: land mask fill + geodesic grid lines with soft glow; ocean nearly transparent dark |
| Star field and faint orbit arcs | Static star sprite layer + two thin elliptical orbit strokes (SVG), parallax on scroll |
| Floating glass chips with icon + two-line label | "Glass" feature chips: `backdrop-blur`, 1 px inner border, 12 % white fill; each links into the app |
| Pill CTA with square arrow icon ("Get Started ↗") | Primary CTA style across the product: pill, label + square icon tile |
| Minimal nav: logo left, centered links, Login / Sign up right | Landing nav: wordmark left, links center, "Explore hackathons ↗" right (no login — auth is v2) |

Do not copy: crypto/trading copy, the heavy green lens flare at bottom-right (too noisy behind text).

## 2. "HelpCenter" — light help page → **Help & Support page**

| Take | Detail |
|---|---|
| Big centered question "How can we help you?" with an underlined key word | Heading in display font; accent underline stroke under "help" |
| Pill search with circular action button | Searches FAQ entries live |
| Three topic cards with line icons | Getting started · Filters & alerts · Data & sources (+ Community "Soon") |
| Accordion list under "Getting Started" | FAQ grouped by topic, shadcn Accordion |
| Mobile: stacked cards, same hierarchy | Same structure at 360 px |

## 3. "Untitled UI" — settings with sidebar → **App shell + Settings**

| Take | Detail |
|---|---|
| Left sidebar: logo, search, icon + label nav, collapsible groups, footer card, user row | `AppSidebar`: wordmark, search trigger (opens ⌘K), grouped nav, footer "Index status" card (live count + last crawl) instead of credits, "Guest" row with "Sign in — soon" |
| "Back to dashboard" breadcrumb | Back link on detail and settings pages |
| Horizontal tab bar for settings sections; select on mobile | Settings tabs: Account · Appearance · Notifications · Privacy & data · Preferences |
| Two-column rows: label + description left, controls right; toggles | All settings rows follow this pattern; shadcn Switch / RadioGroup / Select |

## 4. "Eventor" — iridescent conference landing → **Trending banner + event detail**

| Take | Detail |
|---|---|
| Iridescent pastel/violet gradient hero | Trending banner slide backgrounds: animated mesh gradient (CSS, no images), tinted per theme |
| Countdown blocks (Days / Hours / Minutes / Seconds) | Event detail: countdown to registration close; cards show compact "3d 4h left" |
| Info chips row (email / address / phone) with icons | Event detail key-facts row: location, mode, fee, prize |
| Media cards with date + title overlaid on gradient | Trending slides: date + title overlaid, CTA "View event" |
| Small pill eyebrow labels above section headings | Section eyebrows across landing and app ("Closing soon", "Live index") |

Do not copy: stock photography (none available for crawled events), dense dotted decorations.

## Cross-cutting

- One accent (WEST green) for action and "live" signals; violet iridescence only on Trending.
- Glass surfaces only over imagery/WebGL (landing, banner); app surfaces are solid for legibility.
- Motion is purposeful: scroll-linked on landing, short (150–250 ms) and functional in the app.
