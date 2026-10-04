# 03-01 Summary

Done 2026-10-04. `Scene` (pinned sticky scene, static stacked under reduced motion), `useLandingData`
(query keys shared with the app), `useNow`, `LandingEventCard`, and scenes Live index, Sources (orbit badges
+ wireframe globe replica), Filters (India -> Free -> AI/ML with live counts) and Closing soon (scroll-linked
rail with countdowns). All links go through `landing/links.ts` and currently point at `/search`; Phase 4
swaps that one file to `/explore`. `TextReveal` now watches its heading with `useInView` (an
IntersectionObserver on the masked line never fires). Verified from the DOM: live data in every scene and
the reduced-motion layout. Scroll choreography was NOT visually verified in the last pass because the
browser pane was hidden (animations do not tick there).
