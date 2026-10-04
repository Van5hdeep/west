import type { EmblaCarouselType } from "embla-carousel";
import { useCallback, useEffect, useRef, useState } from "react";

type Blocker = "hover" | "focus" | "hidden" | "drag";

type UseAutoplayOptions = {
  delay?: number;
  /** True under reduced motion, or when there is only one slide. */
  disabled?: boolean;
};

/**
 * Advances an Embla carousel every `delay` ms using chained timeouts. Pauses while the pointer is
 * over it, focus is inside it, the tab is hidden, or a drag is in progress. Every slide change
 * (including the user's own) restarts the full delay, so it resumes 3 s after any interaction.
 */
export function useAutoplay(api: EmblaCarouselType | undefined, options: UseAutoplayOptions = {}) {
  const { delay = 3000, disabled = false } = options;
  const [blockers, setBlockers] = useState<ReadonlySet<Blocker>>(new Set());
  const [index, setIndex] = useState(0);
  /** Bumps each time autoplay (re)starts so the progress bar restarts in step with the timer. */
  const [epoch, setEpoch] = useState(0);
  const running = !disabled && blockers.size === 0;

  const block = useCallback((blocker: Blocker, on: boolean) => {
    setBlockers((prev) => {
      if (prev.has(blocker) === on) return prev;
      const next = new Set(prev);
      if (on) next.add(blocker);
      else next.delete(blocker);
      return next;
    });
  }, []);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect).on("reInit", onSelect);
    const down = () => block("drag", true);
    const up = () => block("drag", false);
    api.on("pointerDown", down).on("pointerUp", up);
    return () => {
      api.off("select", onSelect).off("reInit", onSelect);
      api.off("pointerDown", down).off("pointerUp", up);
    };
  }, [api, block]);

  useEffect(() => {
    const onVisibility = () => block("hidden", document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [block]);

  const wasRunning = useRef(false);
  useEffect(() => {
    if (running && !wasRunning.current) setEpoch((n) => n + 1);
    wasRunning.current = running;
  }, [running]);

  useEffect(() => {
    if (!api || !running) return;
    const id = window.setTimeout(() => api.scrollNext(), delay);
    return () => window.clearTimeout(id);
  }, [api, running, index, delay, epoch]);

  const handlers = {
    onMouseEnter: () => block("hover", true),
    onMouseLeave: () => block("hover", false),
    onFocus: () => block("focus", true),
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) block("focus", false);
    },
  };

  return { handlers, running, index, epoch };
}
