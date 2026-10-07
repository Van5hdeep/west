import { useState } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * The event's own picture from the page it was scraped from, always shown as a small square tile
 * (sources publish anything from wide covers to tiny logos, so one fixed shape keeps every slide
 * alike). Clicking the tile opens the full picture; clicking outside it, or Escape, closes it.
 * A broken link hides the tile and the slide keeps its gradient.
 */
export function BannerImage({
  src,
  name,
  onOpenChange,
}: {
  src: string;
  /** Event name, used to label the tile and the enlarged picture. */
  name: string;
  /** The banner pauses autoplay while the picture is open. */
  onOpenChange?: (open: boolean) => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [broken, setBroken] = useState(false);
  const [open, setOpen] = useState(false);

  if (broken) return null;

  const change = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => change(true)}
        aria-label={`Enlarge picture for ${name}`}
        className={cn(
          "absolute right-6 top-[84px] z-10 size-16 cursor-zoom-in overflow-hidden rounded-2xl bg-white p-1.5 shadow-lift ring-1 ring-black/10 transition-[opacity,transform] duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal sm:right-10 sm:top-1/2 sm:size-28 sm:-translate-y-1/2 sm:p-2",
          loaded ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          // Eager on purpose: off-screen carousel slides are clipped, so lazy images would never load.
          loading="eager"
          decoding="async"
          // A cached or server-rendered picture can finish before React attaches onLoad.
          ref={(img) => {
            if (img?.complete) {
              if (img.naturalWidth > 0) setLoaded(true);
              else setBroken(true);
            }
          }}
          onLoad={() => setLoaded(true)}
          onError={() => setBroken(true)}
          className="size-full object-contain"
        />
      </button>

      <Dialog open={open} onOpenChange={change}>
        <DialogContent className="w-auto max-w-[min(92vw,960px)] place-items-center border-0 bg-transparent p-0 shadow-none sm:rounded-2xl">
          <DialogTitle className="sr-only">{name}</DialogTitle>
          <img
            src={src}
            alt={name}
            referrerPolicy="no-referrer"
            className="max-h-[85vh] w-auto min-w-[min(320px,80vw)] max-w-full rounded-2xl bg-white object-contain p-3 shadow-lift"
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
