# Phase 1: Design System Foundation - Context

**Gathered:** 2026-10-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Replace the visual foundation (colors, fonts, spacing, radii, elevation, motion, theme switching, wordmark) so
that every later phase uses one shared language. Existing pages keep working and simply adopt the new tokens;
page layouts are redesigned in later phases.

</domain>

<decisions>
## Implementation Decisions

### Themes
- **D-01:** Two themes: **Night** (dark, default) and **Day** (light), plus **System**. Stored as
  `west.theme` = `night | day | system` in localStorage; `.dark` class on `<html>` for Night.
- **D-02:** Night grading: near-black with a cool green cast (not pure black), surfaces lift in small
  luminance steps. Day grading: warm off-white paper with cool gray ink (references 2–3).
- **D-03:** Inline a tiny script in `__root.tsx` head that applies the stored theme before paint (no flash).

### Color
- **D-04:** One accent, **WEST green**, for primary actions, active nav, "live" and "open" signals.
- **D-05:** Status colors kept: urgent (closing ≤ 3 days), warn (≤ 10 days), ok (open). Re-tuned for both
  themes.
- **D-06:** Iridescent gradient token set (`--iris-1..3`) reserved for the Trending banner and event-detail
  hero only.

### Typography
- **D-07:** Unbounded (display), Geist (UI/body), Geist Mono (data). Remove all previous font imports.

### Wordmark
- **D-08:** `<WestWordmark>` uses `public/west-logo.png` as `mask-image`, filled with `currentColor`
  (or a gradient), optional `glow` prop adds a layered drop-shadow in accent. Keep the old radar-W
  `WestLogo` only as the favicon-sized mark in collapsed sidebar.

### Motion
- **D-09:** Add `motion` and `lenis`. Motion primitives live in `src/components/motion/`.
- **D-10:** Durations: 150 ms (micro), 250 ms (UI), 600–900 ms (landing reveals). Easing
  `cubic-bezier(0.22, 1, 0.36, 1)` ("out-expo") as `--ease-out`.
- **D-11:** A user-level "Reduce motion" setting (Phase 6) overrides the OS preference; primitives read
  both through `useReducedMotionSafe()`.

### Claude's Discretion
- Exact oklch values within the ranges given in 01-UI-SPEC.md, tuned for AA contrast.
- Restyling of shadcn base components (button, input, card, badge) to the new radii and states.

</decisions>

<specifics>
## Specific Ideas

- Reference 1's green: bright, slightly yellow-green glow (~ `#7CFF6B` in light emission, toned down for UI).
- Pill buttons with a square icon tile on the right (reference 1 "Get Started ↗").

</specifics>

<canonical_refs>
## Canonical References

- `.planning/research/UI-REFERENCES.md` — what each reference contributes
- `.planning/research/STACK.md` — fonts, dependencies, pitfalls
- `src/styles.css` — current tokens to replace
- `src/routes/__root.tsx` — font links and providers
- `src/lib/theme.tsx` — current light/dark hook to replace
- `src/components/west/WestLogo.tsx`, `public/west-logo.png` — logos

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- shadcn components in `src/components/ui/*` already read CSS variables; changing tokens restyles them.
- Tailwind v4 `@theme inline` block maps tokens to utilities (`bg-signal`, `text-urgent`, etc.).

### Established Patterns
- Custom tokens: `--surface`, `--signal`, `--warn`, `--urgent`, `--ok` (+ `-soft`). Keep names so existing
  components continue to compile; add new ones rather than renaming.

### Integration Points
- `useTheme()` is used by `Navbar.tsx`; replace with `ThemeProvider` context exposing
  `{ preference, resolved, setPreference }`.

</code_context>

<deferred>
## Deferred Ideas

- User-selectable accent colors (v2).

</deferred>

---

*Phase: 01-design-foundation*
*Context gathered: 2026-10-04*
