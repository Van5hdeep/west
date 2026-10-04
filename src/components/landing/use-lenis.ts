import Lenis from "lenis";
import { useEffect } from "react";

import { useLandingStatic } from "./use-landing-static";

/** Smooth, inertial scrolling for the landing page only. Off under reduced motion. */
export function useLenis() {
  const reduced = useLandingStatic();

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ duration: 1.1, syncTouch: false, anchors: true });
    let frame = requestAnimationFrame(function tick(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [reduced]);
}
