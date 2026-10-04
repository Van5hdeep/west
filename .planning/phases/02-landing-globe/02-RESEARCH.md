# Phase 2: Research — WebGL Globe with ogl

## Rendering approach

One full-screen `ogl` `Renderer` (alpha, antialias, `dpr = min(devicePixelRatio, 2)`), a `Sphere` geometry
(widthSegments 128, heightSegments 64) and a single `Program`:

**Vertex shader**: standard MVP; pass `vUv` (equirectangular), `vNormal` (world), `vPos`.

**Fragment shader** (in order):
1. `land = texture2D(uMask, vec2(vUv.x + uRotation / (2π), vUv.y)).r` — rotation applied by offsetting U
   (cheaper than rotating the mesh and keeps lighting fixed). **Westward spin = `uRotation` increasing so
   texture slides right → left; verify visually** (sign depends on UV orientation of ogl's Sphere).
2. Base color = mix(ocean, land color, smoothstep(0.45, 0.55, land)).
3. Diffuse: `max(dot(n, sunDir), 0.0) * 0.6 + 0.4`, sunDir = normalize(-0.6, 0.5, 0.6) (upper-left).
4. Grid: geodesic look approximated in UV space with a triangular lattice: transform (lon, lat) with
   `uRotation` applied, compute distance to three line families (0°, 60°, 120°) on a lattice of spacing
   `uGridScale`, `line = 1 - smoothstep(0.0, fwidth*1.5, d)`. Brightness ×1.7 on land. Fade near poles.
   (Requires `OES_standard_derivatives` on WebGL1; ogl uses WebGL2 when available.)
5. Fresnel rim: `pow(1 - dot(n, viewDir), 3.0) * uGlow` added in glow color.
6. Output with `uDim` multiplier and premultiplied alpha.

Second pass (cheap): a camera-facing quad behind the sphere with a radial gradient for bloom; a thin
horizon streak quad. Both additive.

## Speed control

```
target = base + scrollTarget(p) + velocityBoost
speed += (target - speed) * (1 - exp(-dt * 6))   // smooth approach
uRotation += speed * dt * direction(-1 for west)
```

Expose `setTargetSpeed`, `setGlow`, `setDim`, `setOffsetY` via an imperative handle; GlobeHero calls them
from a `motion` `useMotionValueEvent(progress, "change", …)` subscription (no React state).

## Assets

- Land mask: Natural Earth (public domain) 1:50m land, rasterized equirectangular 2048×1024 grayscale,
  exported as WebP ~150–250 KB. Alternative: NASA Visible Earth land/water mask (public domain).
  Generate once with a small Node/Python script committed to `scripts/assets/` and record the source in
  `public/globe/ATTRIBUTION.md`.
- Poster: capture `canvas.toDataURL('image/webp', 0.8)` of the first frame in a dev-only button, save to
  `public/globe/poster.webp`.

## Performance

- Target ≥ 50 fps at 1440 px on integrated GPUs; fragment shader only (no post-processing pipeline).
- Pause loop when hero not intersecting or `document.hidden`.
- Lazy import `GlobeCanvas` with `React.lazy` + `Suspense` fallback = poster `<img>` (also the LCP element,
  with `fetchpriority="high"`), so LCP never waits for WebGL.
- Handle `webglcontextlost` → show poster.

## Pitfalls

- SSR: guard all `window`/WebGL use in effects.
- iOS Safari address-bar resize changes `innerHeight`: size canvas from `ResizeObserver` on the stage, not
  window.
- Lenis + `position: sticky` works; but disable Lenis when reduced motion is on and on touch devices if it
  degrades native momentum (use Lenis `syncTouch: false`).
- Texture seams at U=0/1: use `REPEAT` wrapping on S.
