# 01-02 Summary

Done 2026-10-04. `motion` + `lenis` added to package.json, package-lock.json and bun.lock. Primitives in
`src/components/motion/` (`Reveal`, `Stagger`, `ParallaxLayer`, `TextReveal`, `useReducedMotionSafe`).
`src/components/brand/WestWordmark.tsx` masks `public/west-logo-mask.png` (white alpha copy, 1200 px wide).
The glow sits on a wrapper because `filter` runs before `mask` on a single element. Button gained `primary`
variant + `trailingIcon`; Badge gained `urgent|warn|ok`; Card and Input restyled.
