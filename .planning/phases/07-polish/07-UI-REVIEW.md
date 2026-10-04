# 6-pillar UI review

Self-assessment by the implementer on 2026-10-04, scored 1-4 against the phase UI-SPECs. Evidence is from the
dev server (screenshots taken during development, not archived). Treat it as a checklist for a human review,
not a substitute for one.

| Pillar | Score | Evidence |
|---|---|---|
| Copywriting | 3 | Copy contracts followed (CTA "Explore hackathons", "Soon" badges, coming-soon heading and body, countdown labels, empty/error states, privacy and location statements). FAQ answers were written against the code. Weak spots: a few scene/body strings are longer than the "one line" in the spec; "Illustration" note on the merge scene is wordy. |
| Visuals | 3 | Landing: WebGL globe spinning west with scroll-driven speed, wordmark sweep/hold/exit, six data-driven scenes (all six viewed in the browser). App: sidebar shell, iridescent trending banner, cards, event hero with live countdown, Help matching reference 2, Settings matching reference 3. Gaps: globe fps was not profiled; the landing is Night-only so Day was never reviewed there. |
| Color | 3 | One green accent; iridescent gradient only on the banner and event hero; urgent/warn/ok only for deadlines and status. axe reports 0 contrast failures on the audited routes in Night and Day. The globe land colour is ~40% darker than the spec's value so the white wordmark stays legible. |
| Typography | 3 | Unbounded for display/headings (never below 18 px), Geist for UI, Geist Mono for dates, counts and codes. Scale from 01-UI-SPEC applied via `text-display*` utilities and clamp() headings. The type scale is in px, so "Large text" uses `zoom` rather than rem scaling. |
| Spacing | 3 | 4 px grid, 14 px card radius, 264/72 px sidebar, 64 px top bar, 1280 px content, 16/32 px gutters. No horizontal scroll at 375 px on four checked routes; 44 px tap targets are met for primary controls but several icon buttons are 36-40 px (24 px minimum passes WCAG 2.2). |
| Experience design | 3 | Every list has skeleton, empty and error states; filters, sort and layout live in the URL; palette, shortcuts, skip links, reduced-motion and "Landing animation" off switch; saved/recent/settings all persist. Gaps: no real keyboard-only or screen-reader walkthrough, no Lighthouse run. |

## Top 3 fixes found, and what was done

1. **Banner controls covered the CTA on phones** - fixed (slide reserves space; controls on their own row).
2. **Day theme failed contrast in six places** - fixed by darkening the Day accent, urgent and warn tokens.
3. **Heading reveals never played** (IntersectionObserver on a clipped element) - fixed in `TextReveal`.

## Open items for a human

- Run Lighthouse (mobile) on a production deployment: `vite preview` cannot serve the Cloudflare Worker build
  here, so LCP/Performance budgets were only sampled on the dev server (LCP ~0.4 s, CLS 0.0002, which says
  little about production).
- Keyboard-only and NVDA walkthrough of every page.
- Import a generated `.ics` into Google and Apple Calendar.
- Profile the globe on a mid-range laptop (target 50 fps).
