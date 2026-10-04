# 05-02 Summary

Done 2026-10-04. `EventCard` v2, `EventRow`, `EventGrid` (24 at a time, IntersectionObserver + "Show more"),
`FilterPanel` (right column from 1280 px, Sheet below), `ActiveFilterChips`, skeleton/empty/error states,
`Countdown` (`NowProvider` shared 30 s clock; `src/lib/countdown.ts`). Explore reads `useExploreSearch()`;
sidebar views set the page title; the last Explore URL is remembered for the detail page's back link.
`<Toaster />` was never mounted before; it is now in the root. Old `west/EventCard` stays until Phase 6
replaces the Saved page.
