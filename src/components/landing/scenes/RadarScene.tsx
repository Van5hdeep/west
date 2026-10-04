import { motion, useSpring, useTransform, type MotionValue } from "motion/react";

import { WATCHED_COMPANY_NAMES } from "@/lib/watched-companies";

import { explore } from "../links";
import { Scene, SceneHeader } from "./Scene";

/** Names that fit the radar without crowding it; the full list lives in the crawler watchlist. */
const SHOWN = WATCHED_COMPANY_NAMES.filter((name) => name.length <= 12).slice(0, 18);

const RINGS = [0.3, 0.55, 0.8];

type Blip = { name: string; angle: number; radius: number };

/** Deterministic placement: golden-angle spacing across three rings. */
const BLIPS: Blip[] = SHOWN.map((name, i) => ({
  name,
  angle: (i * 137.508) % 360,
  radius: RINGS[i % RINGS.length]! + ((i * 7) % 5) * 0.015,
}));

export function RadarScene() {
  return (
    <Scene id="radar" height={160}>
      {(progress) => (
        <div className="grid items-center gap-10 md:grid-cols-2">
          <SceneHeader
            eyebrow="Company radar"
            lines={["Launches don't", "slip past."]}
            body="We watch company event pages and the news, so a new NVIDIA or Google hackathon shows up without you hunting for it."
            link={{
              label: "Explore company hackathons",
              ...explore({ region: "Online" }),
            }}
          />
          <Radar progress={progress} />
        </div>
      )}
    </Scene>
  );
}

function Radar({ progress }: { progress: MotionValue<number> }) {
  const sweep = useTransform(progress, [0.08, 0.9], [0, 360]);

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[560px]"
      role="img"
      aria-label={`Radar of watched companies: ${SHOWN.join(", ")}`}
    >
      <div className="absolute inset-0 rounded-full border border-white/12 bg-[radial-gradient(circle,oklch(0.2_0.04_150/0.55),transparent_70%)]" />
      {RINGS.map((r) => (
        <div
          key={r}
          className="absolute rounded-full border border-white/10"
          style={{ inset: `${(1 - r) * 50}%` }}
        />
      ))}
      <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
      <div className="absolute inset-y-0 left-1/2 w-px bg-white/10" />

      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          rotate: sweep,
          background:
            "conic-gradient(from 0deg, transparent 0deg 285deg, oklch(0.86 0.21 140 / 0.04) 300deg, oklch(0.86 0.21 140 / 0.38) 360deg)",
        }}
      />
      <div className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal shadow-[0_0_20px_var(--glow)]" />

      {BLIPS.map((blip) => (
        <CompanyBlip key={blip.name} blip={blip} sweep={sweep} />
      ))}
    </div>
  );
}

function CompanyBlip({ blip, sweep }: { blip: Blip; sweep: MotionValue<number> }) {
  const seen = useTransform(sweep, (angle): number => (angle >= blip.angle ? 1 : 0));
  const reveal = useSpring(seen, { stiffness: 220, damping: 16 });
  const rad = (blip.angle * Math.PI) / 180;
  const left = Number((50 + Math.sin(rad) * blip.radius * 50).toFixed(4));
  const top = Number((50 - Math.cos(rad) * blip.radius * 50).toFixed(4));

  return (
    <motion.div
      className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap"
      style={{ left: `${left}%`, top: `${top}%`, opacity: reveal, scale: reveal }}
    >
      <span className="size-1.5 rounded-full bg-signal shadow-[0_0_10px_var(--glow)]" />
      <span className="font-mono text-[11px] text-foreground/90 sm:text-[12px]">{blip.name}</span>
    </motion.div>
  );
}
