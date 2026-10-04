# Stack Research for the Redesign

## Already in the project (reuse)

| Package | Use in redesign |
|---|---|
| `ogl` | WebGL globe (`GlobeCanvas`); already used by `SideRays.tsx`, so no new 3D dependency |
| `embla-carousel-react` | Trending banner (loop, drag/swipe); autoplay implemented with a small hook, not a plugin |
| `cmdk` + `src/components/ui/command.tsx` | ⌘K command palette |
| `vaul` / `src/components/ui/drawer.tsx`, `sheet.tsx` | Mobile sidebar drawer |
| `src/components/ui/sidebar.tsx` (shadcn sidebar) | Base for `AppSidebar` (collapsible, icon mode, mobile sheet, keyboard shortcut) |
| `sonner` | Toasts ("Saved", "Copied link", "Calendar file downloaded") |
| `@radix-ui/*` via shadcn (`tabs`, `switch`, `radio-group`, `accordion`, `select`) | Settings, Help |
| `lucide-react` | Icons (keep one icon family) |
| `date-fns` | Countdown and relative dates |

## New dependencies

| Package | Why | Size (gzip, approx.) |
|---|---|---|
| `motion` (Framer Motion v12) | `useScroll`, `useTransform`, `useSpring`, `useVelocity`, `AnimatePresence`, `useReducedMotion`; SSR-safe | ~35 KB, tree-shaken; landing route only for scroll code |
| `lenis` | Smooth, inertial scrolling for the landing story so the pinned hero feels cinematic | ~4 KB |

Rejected:

- `three` / `@react-three/fiber`: ~150–600 KB for a single sphere; `ogl` does the job.
- `cobe`: dotted globe only; cannot do filled continents + wireframe as in reference 1.
- `gsap` ScrollTrigger: capable, but `motion` covers the needs and matches React idioms already used.

## Fonts (Google Fonts, free)

- **Unbounded** 300/400/600 — display (hero, page titles, section headings). Wide geometry echoes the wordmark.
- **Geist** 400/500/600 — UI and body.
- **Geist Mono** 400/500 — dates, countdowns, counts, source tags.
- Remove: Manrope, DM Mono, Pixelify Sans, Google Sans Code, Product Sans (`styles.css` import and
  `__root.tsx` link).
- Load with `display=swap`; preload only Geist 400/500 and Unbounded 300 to protect LCP.

## Assets

- Earth land mask: public-domain equirectangular map (NASA Visible Earth "Blue Marble" land/water mask or
  Natural Earth 1:110m land polygons rasterized). Ship as `public/globe/earth-mask.webp`, 2048×1024,
  grayscale, ≤ 250 KB. Record the source URL and license in `public/globe/ATTRIBUTION.md`.
- Poster fallback: `public/globe/poster.webp` (render one frame of the globe at 1600×900), ≤ 120 KB.
- No stock photos.

## Pitfalls

- WebGL in SSR: `GlobeCanvas` must mount client-only (`useEffect`) and render the poster during SSR.
- Mobile Safari: cap device pixel ratio at 2, handle `webglcontextlost`.
- Scroll jank: drive the shader's uniforms from `requestAnimationFrame`, never from React state.
- Lenis + sticky: use `position: sticky` sections inside a tall wrapper; avoid scroll-jacking that breaks
  keyboard or screen-reader scrolling; disable Lenis when reduced motion is on.
- Lockfiles: run `npm install` **and** `bun install` so both lockfiles change together.
