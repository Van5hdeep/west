import { useEffect, useMemo, useRef } from "react";

export type SpinBoost = {
  /** Current boost (0 at rest). */
  get: () => number;
  /** Sets the boost and lets it decay by itself; `onTick` runs on every frame until it is gone. */
  push: (next: number) => void;
};

/**
 * A short-lived extra spin for the globe: pushed up by an event (scroll velocity, a keystroke),
 * then decaying exponentially with time constant `tau` seconds (gone after ~3 tau).
 */
export function useSpinBoost(onTick: () => void, tau = 0.13): SpinBoost {
  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;
  const state = useRef({ value: 0, frame: 0, last: 0 });

  useEffect(() => {
    const s = state.current;
    return () => cancelAnimationFrame(s.frame);
  }, []);

  return useMemo<SpinBoost>(
    () => ({
      get: () => state.current.value,
      push: (next) => {
        const b = state.current;
        b.value = next;
        if (b.frame) return;
        b.last = 0;
        const tick = (time: number) => {
          const dt = b.last ? (time - b.last) / 1000 : 0;
          b.last = time;
          b.value *= Math.exp(-dt / tau);
          if (b.value < 0.01) {
            b.value = 0;
            b.frame = 0;
          } else {
            b.frame = requestAnimationFrame(tick);
          }
          onTickRef.current();
        };
        b.frame = requestAnimationFrame(tick);
      },
    }),
    [tau],
  );
}
