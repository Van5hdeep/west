# Accessibility, reduced-motion and responsive report

Run 2026-10-04 against the dev server. axe-core (rules `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) was
injected into each page from a temporary copy that was deleted afterwards.

## axe results (after fixes)

| Route | Night | Day |
|---|---|---|
| `/` (landing, Night only) | 0 | n/a |
| `/explore`, `/explore?region=India&view=list` | 0 | 0 |
| `/event/:id` | 0 | 0 |
| `/saved` | 0 | 0 |
| `/recent`, `/soon/accounts`, `/privacy` | 0 | not run |
| `/settings` (appearance, notifications, privacy, preferences, account) | 0 | appearance 0 |
| `/help`, `/about`, `/sources` | 0 | help 0, about 0, sources 0 |

## Findings fixed

| Finding | Fix |
|---|---|
| "Soon" badges 4.2:1 (iris text on iris tint) | badge text now `foreground` |
| Carousel dots 16 px (target size) | 24 px hit area |
| Card/row title links 19.5 px high (stretched link) | `min-h-6` |
| Landing chip subtitle 3.9:1 over bright land | chip background 0.62 -> 0.82 alpha, text white/80 |
| `aria-label` on a bare span (sources orbit) | `role="img"` |
| Day: urgent badge 4.42:1, green on green 4.3:1, amber 3.6:1 | Day `--urgent`, `--signal`/`--primary`/`--ring`/`--ok` darkened to L 0.48-0.52, `--warn` to L 0.50 |
| Day: muted sidebar "Soon" items at 80% opacity | full muted colour |

## Keyboard and structure (what was actually checked)

- Skip link ("Skip to content") added to the app shell (`#main`) and landing nav (`#how`).
- Dialogs, sheets and the palette are Radix primitives (focus trap, Esc, focus return). The palette was
  opened with Ctrl+K, searched, and navigated with Enter in the browser.
- Banner: arrow keys change slide while focus is inside; dots and arrows are real buttons with labels.
- **Not done:** a full keyboard-only walkthrough of every page and a screen-reader (NVDA) pass.

## Reduced motion

- `html[data-motion="reduce"]` (Settings, "Always reduce") and `prefers-reduced-motion` both: zero animation
  durations, transitions limited to colour/opacity at 150 ms. "Allow motion" ignores the OS preference.
- Landing: poster instead of the globe, wordmark fully shown, 100svh hero, scenes stacked with final values,
  no Lenis (verified through the DOM at 375 px: no canvas, `clip-path: none`, section heights = viewport).
- Banner: autoplay off (no progress bar); Pipeline line drawn statically.

## Responsive

Checked at 375 px for `/explore`, `/event/:id`, `/settings`, `/help`: `scrollWidth === innerWidth` on all.
Fixed on the way: banner controls overlapped the CTA on phones (slide now reserves 72 px at the bottom).
360 / 768 / 1024 / 1440 were not each walked through; 1024 and 1440 were used throughout development.
