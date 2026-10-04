import { motion, useTransform, type MotionValue } from "motion/react";
import { useMemo } from "react";

import { SourceLogo } from "@/components/west/SourceLogo";
import { cn } from "@/lib/utils";
import type { SourceStatus } from "@/server/ingestion/types";

import { useLandingData } from "../use-landing-data";
import { Scene, SceneHeader } from "./Scene";

const NUMBER_WORDS = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
];

const HEALTH: Record<string, string> = {
  healthy: "bg-signal",
  idle: "bg-signal",
  running: "bg-warn",
  degraded: "bg-warn",
  failed: "bg-urgent",
};

const FALLBACK = [
  "Unstop",
  "Devfolio",
  "Devpost",
  "MLH",
  "lablab.ai",
  "Reskilll",
  "AngelHack",
  "Web discovery",
];

const toRad = (deg: number) => (deg * Math.PI) / 180;

export function SourcesScene() {
  const { sources } = useLandingData();

  const active = useMemo(
    () => (sources ?? []).filter((s) => s.active).sort((a, b) => b.discovered - a.discovered),
    [sources],
  );
  const word = NUMBER_WORDS[active.length] ?? String(active.length);
  const headline = active.length > 0 ? `${word} places.` : "Eight places.";

  return (
    <Scene id="sources" height={200}>
      {(progress) => (
        <div className="grid items-center gap-10 md:grid-cols-2">
          <SceneHeader
            eyebrow="Every source"
            lines={[headline, "One list."]}
            body="Unstop, Devfolio, Devpost, MLH, lablab.ai and more — plus the open web."
            link={{ label: "See all sources", to: "/sources" }}
          />
          <OrbitDiagram progress={progress} sources={active} />
        </div>
      )}
    </Scene>
  );
}

type Badge = { key: string; name: string; count: number | null; state: string; logoUrl?: string };

function OrbitDiagram({
  progress,
  sources,
}: {
  progress: MotionValue<number>;
  sources: SourceStatus[];
}) {
  const badges: Badge[] = useMemo(() => {
    if (sources.length === 0) {
      return FALLBACK.map((name) => ({ key: name, name, count: null, state: "idle" }));
    }
    return sources.slice(0, 8).map((s) => ({
      key: s.id,
      name: s.name,
      count: s.discovered,
      state: s.state,
      ...(s.logoUrl ? { logoUrl: s.logoUrl } : {}),
    }));
  }, [sources]);

  const inner = badges.slice(0, 4);
  const outer = badges.slice(4);
  const spin = useTransform(progress, [0, 1], [0, 60]);
  const spinBack = useTransform(progress, [0, 1], [0, -60]);
  const meridian = useTransform(progress, [0, 1], [0, 120]);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[560px]">
      <svg viewBox="0 0 600 600" className="absolute inset-0 size-full" aria-hidden="true">
        <ellipse
          cx="300"
          cy="300"
          rx="195"
          ry="107"
          fill="none"
          stroke="white"
          strokeOpacity="0.12"
        />
        <ellipse
          cx="300"
          cy="300"
          rx="275"
          ry="151"
          fill="none"
          stroke="white"
          strokeOpacity="0.1"
        />
        <GlobeReplica rotation={meridian} />
      </svg>
      {inner.map((badge, i) => (
        <OrbitBadge
          key={badge.key}
          badge={badge}
          index={i}
          total={inner.length}
          radius={195 / 600}
          flatten={107 / 195}
          base={-90}
          spin={spin}
          progress={progress}
        />
      ))}
      {outer.map((badge, i) => (
        <OrbitBadge
          key={badge.key}
          badge={badge}
          index={i + 4}
          total={outer.length}
          radius={275 / 600}
          flatten={151 / 275}
          base={-45}
          spin={spinBack}
          progress={progress}
        />
      ))}
    </div>
  );
}

/** Small wireframe globe: meridians rotate with scroll, parallels stay put. */
function GlobeReplica({ rotation }: { rotation: MotionValue<number> }) {
  const R = 72;
  const meridians = [0, 30, 60, 90, 120, 150];
  return (
    <g stroke="var(--signal)" strokeOpacity="0.55" fill="none">
      <circle cx="300" cy="300" r={R} fill="var(--signal-soft)" />
      {[-60, -30, 0, 30, 60].map((lat) => (
        <ellipse
          key={lat}
          cx="300"
          cy={300 - R * Math.sin(toRad(lat))}
          rx={R * Math.cos(toRad(lat))}
          ry={R * Math.cos(toRad(lat)) * 0.18}
        />
      ))}
      {meridians.map((deg) => (
        <Meridian key={deg} base={deg} rotation={rotation} radius={R} />
      ))}
    </g>
  );
}

function Meridian({
  base,
  rotation,
  radius,
}: {
  base: number;
  rotation: MotionValue<number>;
  radius: number;
}) {
  const rx = useTransform(rotation, (r) => Math.abs(Math.cos(toRad(base + r))) * radius);
  return <motion.ellipse cx="300" cy="300" rx={rx} ry={radius} />;
}

function OrbitBadge({
  badge,
  index,
  total,
  radius,
  flatten,
  base,
  spin,
  progress,
}: {
  badge: Badge;
  index: number;
  total: number;
  radius: number;
  flatten: number;
  base: number;
  spin: MotionValue<number>;
  progress: MotionValue<number>;
}) {
  const offset = base + (360 / total) * (index % total);
  const left = useTransform(
    spin,
    (s) => `${(50 + radius * 100 * Math.cos(toRad(offset + s))).toFixed(4)}%`,
  );
  const top = useTransform(
    spin,
    (s) => `${(50 + radius * flatten * 100 * Math.sin(toRad(offset + s))).toFixed(4)}%`,
  );
  const start = 0.04 + index * 0.05;
  const opacity = useTransform(progress, [start, start + 0.12], [0, 1]);

  return (
    <motion.div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left, top, opacity }}
    >
      <div className="glass !bg-[oklch(0.14_0.012_160/0.62)] flex items-center gap-2 whitespace-nowrap rounded-[12px] py-1.5 pl-2 pr-3 text-[12px] text-foreground sm:text-[13px]">
        <SourceLogo
          source={badge.name}
          {...(badge.logoUrl ? { logoUrl: badge.logoUrl } : {})}
          className="size-5"
        />
        <span className="font-medium">{badge.name}</span>
        {badge.count !== null && (
          <span className="font-mono text-[11px] text-muted-foreground">{badge.count}</span>
        )}
        <span
          role="img"
          aria-label={`status ${badge.state}`}
          className={cn("size-1.5 rounded-full", HEALTH[badge.state] ?? "bg-muted-foreground")}
        />
      </div>
    </motion.div>
  );
}
