import { motion, useTransform, type MotionValue } from "motion/react";

const R = 300;
const toRad = (deg: number) => (deg * Math.PI) / 180;

function Meridian({ base, rotation }: { base: number; rotation: MotionValue<number> }) {
  const rx = useTransform(rotation, (r) => Math.abs(Math.cos(toRad(base + r))) * R);
  return <motion.ellipse cx="0" cy="0" rx={rx} ry={R} />;
}

type GlobeLineArtProps = {
  /** Progress through Act 2; the globe turns up to 90 degrees across it. */
  progress: MotionValue<number>;
};

/**
 * A faint wireframe globe pinned behind all of Act 2 so the story keeps the hero's planet in
 * view. It sits in a zero-height sticky box, so it never pushes the scenes down.
 */
export function GlobeLineArt({ progress }: GlobeLineArtProps) {
  const rotation = useTransform(progress, [0, 1], [0, 90]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none sticky top-0 z-0 -mb-[100svh] h-[100svh] w-full overflow-hidden opacity-[0.12]"
    >
      <svg
        viewBox="-400 -400 800 800"
        preserveAspectRatio="xMidYMid slice"
        className="size-full"
        fill="none"
        stroke="white"
        strokeWidth="1.2"
      >
        <circle cx="0" cy="0" r={R} />
        {[-60, -30, 0, 30, 60].map((lat) => (
          <ellipse
            key={lat}
            cx="0"
            cy={-R * Math.sin(toRad(lat))}
            rx={R * Math.cos(toRad(lat))}
            ry={R * Math.cos(toRad(lat)) * 0.14}
          />
        ))}
        {[0, 30, 60, 90, 120, 150].map((deg) => (
          <Meridian key={deg} base={deg} rotation={rotation} />
        ))}
      </svg>
    </div>
  );
}

/** Static variant for the final CTA, where the globe is larger and dimmer. */
export function GlobeSilhouette() {
  return (
    <svg
      aria-hidden="true"
      viewBox="-400 -400 800 800"
      className="pointer-events-none absolute left-1/2 top-1/2 size-[min(120vw,900px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.08]"
      fill="none"
      stroke="white"
      strokeWidth="1.2"
    >
      <circle cx="0" cy="0" r={R} />
      {[-60, -30, 0, 30, 60].map((lat) => (
        <ellipse
          key={lat}
          cx="0"
          cy={-R * Math.sin(toRad(lat))}
          rx={R * Math.cos(toRad(lat))}
          ry={R * Math.cos(toRad(lat)) * 0.14}
        />
      ))}
      {[0, 30, 60, 90, 120, 150].map((deg) => (
        <ellipse key={deg} cx="0" cy="0" rx={Math.abs(Math.cos(toRad(deg + 20))) * R} ry={R} />
      ))}
    </svg>
  );
}
