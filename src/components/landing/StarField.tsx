import { motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useMemo } from "react";

type Star = { x: number; y: number; r: number; o: number };

/** Small deterministic PRNG so server and client render identical stars. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeStars(count: number, seed: number, maxR: number): Star[] {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, () => ({
    x: Math.round(rand() * 10000) / 100,
    y: Math.round(rand() * 10000) / 100,
    r: Math.round((0.4 + rand() * maxR) * 100) / 100,
    o: Math.round((0.25 + rand() * 0.6) * 100) / 100,
  }));
}

function Layer({ stars, y }: { stars: Star[]; y: MotionValue<string> }) {
  return (
    <motion.svg
      aria-hidden="true"
      className="absolute inset-x-0 -top-[25%] h-[150%] w-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ y }}
    >
      {stars.map((s, i) => (
        <ellipse
          key={i}
          cx={s.x}
          cy={s.y}
          rx={s.r * 0.07}
          ry={s.r * 0.07 * 1.9}
          opacity={s.o}
          fill="white"
        />
      ))}
    </motion.svg>
  );
}

type StarFieldProps = {
  /** Scroll progress 0..1 that drives the parallax. Omit for a still field. */
  progress?: MotionValue<number>;
  /** Draw the two faint orbit ellipses around the hero globe. */
  orbits?: boolean;
};

/** Two parallax layers (~250 stars), optionally with two faint orbit ellipses. */
export function StarField({ progress, orbits = true }: StarFieldProps) {
  const far = useMemo(() => makeStars(170, 7, 1.1), []);
  const near = useMemo(() => makeStars(80, 21, 1.8), []);
  const still = useMotionValue(0);
  const source = progress ?? still;
  const farY = useTransform(source, [0, 1], ["0%", "-10%"]);
  const nearY = useTransform(source, [0, 1], ["0%", "-20%"]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <Layer stars={far} y={farY} />
      <Layer stars={near} y={nearY} />
      {orbits && <Orbits />}
    </div>
  );
}

/** Two faint orbit ellipses that frame the hero globe. */
export function Orbits() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full"
      viewBox="0 0 1000 600"
      preserveAspectRatio="xMidYMid slice"
    >
      <ellipse
        cx="500"
        cy="470"
        rx="470"
        ry="250"
        fill="none"
        stroke="white"
        strokeOpacity="0.08"
        strokeWidth="1"
      />
      <ellipse
        cx="500"
        cy="500"
        rx="640"
        ry="330"
        fill="none"
        stroke="white"
        strokeOpacity="0.06"
        strokeWidth="1"
        transform="rotate(-6 500 500)"
      />
    </svg>
  );
}
