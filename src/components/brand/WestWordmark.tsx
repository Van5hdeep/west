import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

type WestWordmarkProps = {
  className?: string;
  /** CSS background for the letters (color or gradient). Defaults to currentColor. */
  fill?: string;
  /** Layered accent glow, meant for Night surfaces. */
  glow?: boolean;
  style?: CSSProperties;
};

/** A soft halo: a tight rim keeps the edges crisp, one wide low-alpha bloom adds the neon. */
const GLOW =
  "drop-shadow(0 0 1px oklch(0.92 0.1 140 / 0.3)) drop-shadow(0 0 22px oklch(0.86 0.21 140 / 0.16))";

/**
 * The WEST logo (vector, traced from west-logo.png) drawn as a CSS mask over `fill`, so it can take any color, a gradient or a glow.
 * Size it with a width (or height) class; the aspect ratio of the artwork is fixed.
 */
export function WestWordmark({ className, fill, glow = false, style }: WestWordmarkProps) {
  // `filter` runs before `mask` on one element, so the glow lives on a wrapper around the mask.
  const letters = (
    <span
      role="img"
      aria-label="WEST"
      className={cn("block aspect-[2170/725] w-full", !glow && className)}
      style={{
        background: fill ?? "currentColor",
        WebkitMaskImage: "url(/west-logo.svg)",
        maskImage: "url(/west-logo.svg)",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskPosition: "left center",
        maskPosition: "left center",
        ...(glow ? undefined : style),
      }}
    />
  );

  if (!glow) return letters;

  return (
    <span className={cn("inline-block", className)} style={{ filter: GLOW, ...style }}>
      {letters}
    </span>
  );
}
