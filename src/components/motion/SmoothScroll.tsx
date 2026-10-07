import { useRouter } from "@tanstack/react-router";
import Lenis from "lenis";
import { cancelFrame, frame } from "motion/react";
import { useEffect } from "react";

import { useReducedMotionSafe } from "./use-reduced-motion-safe";

let active: Lenis | null = null;

/** Scrolls to an element through Lenis when it is running, natively otherwise. */
export function scrollToElement(element: HTMLElement, offset = -96) {
  if (active) {
    active.scrollTo(element, { offset });
    return;
  }
  const top = element.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: "auto" });
}

/**
 * App-wide inertial scrolling (Lenis) on the window. Off under reduced motion.
 *
 * Lenis is stepped from Motion's frame loop, so `useScroll` transforms read the
 * new scroll position in the same frame instead of one frame late.
 */
export function SmoothScroll() {
  const reduced = useReducedMotionSafe();
  const router = useRouter();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1,
      syncTouch: false,
      anchors: { offset: -72 },
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      respectReducedMotion: false, // decided above, including the in-app override
    });

    active = lenis;
    const step = ({ timestamp }: { timestamp: number }) => lenis.raf(timestamp);
    frame.update(step, true);

    // Radix dialogs, sheets and the palette lock the body: freeze the page behind them.
    const body = document.body;
    const syncLock = () => {
      if (body.hasAttribute("data-scroll-locked")) lenis.stop();
      else lenis.start();
    };
    const observer = new MutationObserver(syncLock);
    observer.observe(body, { attributes: true, attributeFilter: ["data-scroll-locked"] });

    // Kill leftover momentum before the router scrolls, then re-measure the new page.
    const offBefore = router.subscribe("onBeforeNavigate", () => {
      lenis.scrollTo(lenis.actualScroll, { immediate: true, force: true });
    });
    const offResolved = router.subscribe("onResolved", () => lenis.resize());

    return () => {
      offBefore();
      offResolved();
      observer.disconnect();
      cancelFrame(step);
      lenis.destroy();
      if (active === lenis) active = null;
    };
  }, [reduced, router]);

  return null;
}
