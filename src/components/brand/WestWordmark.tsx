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

const GLOW = "drop-shadow(0 0 12px var(--glow)) drop-shadow(0 0 40px var(--glow))";

/**
 * The WEST logo drawn as a CSS mask over `fill`, so it can take any color, a gradient or a glow.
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
        WebkitMaskImage: "url(/west-logo-mask.png)",
        maskImage: "url(/west-logo-mask.png)",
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
