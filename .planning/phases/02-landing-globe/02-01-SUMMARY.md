# 02-01 Summary

Done 2026-10-04. `GlobeCanvas` (ogl, WebGL2 only) ray-casts the sphere in one full-screen-triangle fragment
shader: land from `public/globe/earth-mask.webp` (Natural Earth, public domain, 46 KB, built by
`scripts/assets/build-earth-mask.py`), geodesic icosahedron grid via barycentric edge distance, fresnel rim
and bloom. Handle API: `setTargetSpeed/Glow/Dim/OffsetY/Scale/Rotation`, `snapshot`. Increasing rotation moves
the surface right to left (westward), verified by two screenshots. Land colour was darkened ~40% from the
spec so the white wordmark stays legible over it. No `Sphere` mesh was needed.
