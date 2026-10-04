import { useMemo } from "react";

/** Small string hash so every event gets its own, stable gradient. */
export function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

type IridescentBackdropProps = {
  seed: string;
  className?: string;
};

/**
 * Animated mesh gradient from the --iris tokens (no images). Blob positions and the order of
 * the three hues come from the seed. A scrim keeps text on top at 4.5:1 in both themes.
 */
export function IridescentBackdrop({ seed, className }: IridescentBackdropProps) {
  const background = useMemo(() => {
    const h = hashString(seed);
    const pick = (shift: number, range: number) => 10 + (((h >>> shift) & 0xff) / 255) * range;
    const hues = [
      ["var(--iris-1)", "var(--iris-2)", "var(--iris-3)"],
      ["var(--iris-2)", "var(--iris-3)", "var(--iris-1)"],
      ["var(--iris-3)", "var(--iris-1)", "var(--iris-2)"],
    ][h % 3]!;
    return [
      `radial-gradient(48% 70% at ${pick(0, 30)}% ${pick(8, 40)}%, ${hues[0]}, transparent)`,
      `radial-gradient(50% 75% at ${pick(16, 30) + 50}% ${pick(24, 40)}%, ${hues[1]}, transparent)`,
      `radial-gradient(60% 80% at ${pick(4, 60)}% ${pick(12, 30) + 60}%, ${hues[2]}, transparent)`,
    ].join(", ");
  }, [seed]);

  return (
    <div aria-hidden="true" className={`overflow-hidden bg-card ${className ?? ""}`}>
      <div
        className="absolute -inset-[15%] will-change-transform motion-safe:animate-[west-iris_18s_ease-in-out_infinite_alternate]"
        style={{ backgroundImage: background }}
      />
      {/* Scrim: dark in Night, light in Day, fading out to the right. */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,oklch(1_0_0/0.7),oklch(1_0_0/0.15)_70%,transparent)] dark:bg-[linear-gradient(90deg,oklch(0_0_0/0.62),oklch(0_0_0/0.2)_70%,transparent)]" />
    </div>
  );
}
