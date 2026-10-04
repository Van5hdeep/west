# Phase 2: Landing — Globe & Scroll Story - Context

**Gathered:** 2026-10-04
**Status:** Ready for planning

<domain>
## Phase Boundary

The landing page's first act: a pinned, full-screen hero with a WebGL Earth (reference 1) that spins
westward, accelerates as the visitor scrolls, reveals the WEST wordmark (current logo), holds it, and
releases it before Act 2 (Phase 3) begins. Includes landing nav, floating feature chips, primary CTA and
all fallbacks. Capability sections are Phase 3.

</domain>

<decisions>
## Implementation Decisions

### Globe look (reference 1)
- **D-01:** Sphere framed low: center at ~78 % viewport height on desktop (top ~60 % of the globe visible),
  ~70 % on mobile with a smaller radius so the wordmark fits above it.
- **D-02:** Continents: solid fill from a land mask texture, pale green (Night) / deep green (Day), with
  soft shading by sun direction. Oceans: very dark, ~15 % opacity so stars faintly show at the limb.
- **D-03:** Wireframe: triangulated geodesic grid (icosphere edges, subdivision 3) drawn as anti-aliased
  lines in the fragment shader (barycentric/edge distance), brighter on land, glowing green.
- **D-04:** Rim light: fresnel atmosphere in `--glow`, strongest at upper-left; additive bloom sprite
  behind the globe; faint lens streak at the horizon (subtle, never over text).
- **D-05:** Background: near-black gradient + static star field (two parallax layers, CSS/SVG, ~250 stars)
  + two thin orbit ellipses (SVG strokes at 8 % opacity).

### Rotation (user request)
- **D-06:** Spin direction "toward the west": the surface moves **right → left** on screen (rotation about
  the Y axis with negative angular velocity in our convention). See STATE.md open question 1.
- **D-07:** Base angular speed 0.08 rad/s (one turn ≈ 78 s). Scroll drives a target speed up to 3.2 rad/s at
  peak; actual speed eases toward target with a critically damped spring (no snapping). Scroll velocity adds
  a short boost (max +1.0 rad/s) that decays over ~400 ms.
- **D-08:** Slight axial tilt (23.4°) and a slow camera dolly-in during the hero for depth.

### Scroll story (hero is 320 vh tall, content pinned with `position: sticky`)
- **D-09:** Timeline by hero scroll progress p ∈ [0,1] — see 02-UI-SPEC.md storyboard.
- **D-10:** Wordmark: uses `<WestWordmark glow>`; reveal is a left→right mask sweep (matches the logo's arrow
  pointing right) plus letter-spacing/scale settle; exit scales up 1.0→1.6 while fading and blurring, as if
  flying past the camera.
- **D-11:** Feature chips (glass, reference 1) float around the globe during the opening, then drift outward
  and fade before the wordmark appears; they return in Phase 3 as real links.

### Tech
- **D-12:** `ogl` renderer, client-only, lazy-imported after first paint (`requestIdleCallback` fallback to
  `setTimeout(…, 200)`). Uniforms updated in a rAF loop; React never re-renders per frame.
- **D-13:** `lenis` smooth scroll on the landing route only; `motion` `useScroll` provides progress.
- **D-14:** Pause rendering when the hero is offscreen (IntersectionObserver) or the tab is hidden.
- **D-15:** Reduced motion or no WebGL → `public/globe/poster.webp` + wordmark statically shown; no pinning
  (hero becomes 100 vh).

### Claude's Discretion
- Exact shader math, colors within the UI-SPEC palette, chip positions per breakpoint.

</decisions>

<specifics>
## Specific Ideas

- Reference 1: huge thin wide title over the globe's horizon; glass chips "Diverse Asset Selection",
  "Fast & Secure Execution", etc. WEST chips: "420+ open hackathons", "Closing-soon first",
  "Free & paid filters", "India + global".
- Arrow in the logo points east while the Earth turns west: lean into it — wordmark sweeps in eastward
  as the planet races westward (counter-motion reads as speed).

</specifics>

<canonical_refs>
## Canonical References

- `.planning/phases/01-design-foundation/01-UI-SPEC.md` — tokens, motion, wordmark
- `.planning/phases/02-landing-globe/02-UI-SPEC.md` — storyboard and layout
- `.planning/phases/02-landing-globe/02-RESEARCH.md` — shader approach and pitfalls
- `.planning/research/UI-REFERENCES.md` §1
- `src/components/west/SideRays.tsx` — existing `ogl` usage pattern in this codebase

</canonical_refs>

<code_context>
## Existing Code Insights

- `src/routes/index.tsx` renders `LandingPage` from `src/components/west/LandingPage.tsx` — replace
  wholesale with `src/components/landing/*`.
- `SideRays.tsx` shows how `ogl` Renderer/Program/Mesh are set up and cleaned up in this project.
- `fetchCrawlerStatus()` gives live `indexed` count for chips.

</code_context>

<deferred>
## Deferred Ideas

- Interactive drag-to-rotate globe; city markers for event locations (needs geocoding) — v2.

</deferred>

---

*Phase: 02-landing-globe*
*Context gathered: 2026-10-04*
