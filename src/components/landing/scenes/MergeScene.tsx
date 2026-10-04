import { motion, useTransform, type MotionValue } from "motion/react";
import { useMemo } from "react";

import type { Opportunity } from "@/data/opportunities";

import { useNow } from "@/lib/use-now";
import { useLandingData } from "../use-landing-data";
import { LandingEventCard, SourcePill } from "./LandingEventCard";
import { Scene, SceneHeader } from "./Scene";

type Pair = {
  event: Opportunity | null;
  title: string;
  left: { name: string; logoUrl?: string | undefined };
  right: { name: string; logoUrl?: string | undefined };
  example: boolean;
};

const EXAMPLE: Pair = {
  event: null,
  title: "Example: Global AI Build Week",
  left: { name: "Devpost" },
  right: { name: "MLH" },
  example: true,
};

export function MergeScene() {
  const { events } = useLandingData();
  const now = useNow(1000);

  const pair = useMemo<Pair>(() => {
    const merged = events.find((e) => e.sources.length > 1);
    if (!merged) return EXAMPLE;
    return {
      event: merged,
      title: merged.name,
      left: merged.sources[0]!,
      right: merged.sources[1]!,
      example: false,
    };
  }, [events]);

  return (
    <Scene id="merge" height={160}>
      {(progress) => (
        <div className="flex flex-col items-center gap-10">
          <SceneHeader
            eyebrow="One listing, every source"
            lines={["Same hackathon, listed twice?", "You'll see it once."]}
            body="Duplicates across platforms merge, and every link stays."
            align="center"
          />
          <MergeStage progress={progress} pair={pair} now={now} />
        </div>
      )}
    </Scene>
  );
}

function RawListing({ title, source }: { title: string; source: Pair["left"] }) {
  return (
    <div className="flex h-full flex-col gap-3 rounded-lg border border-white/12 bg-card/80 p-4 backdrop-blur-md">
      <h3 className="line-clamp-2 text-[17px] font-semibold leading-snug tracking-[-0.01em]">
        {title}
      </h3>
      <div className="mt-auto">
        <SourcePill name={source.name} logoUrl={source.logoUrl} />
      </div>
    </div>
  );
}

function MergeStage({
  progress,
  pair,
  now,
}: {
  progress: MotionValue<number>;
  pair: Pair;
  now: Date | null;
}) {
  const slide = useTransform(progress, [0.15, 0.55], [1, 0]);
  const leftX = useTransform(slide, (s) => `${-40 * s}%`);
  const rightX = useTransform(slide, (s) => `${40 * s}%`);
  const rawOpacity = useTransform(progress, [0.5, 0.65], [1, 0]);
  const mergedOpacity = useTransform(progress, [0.55, 0.7], [0, 1]);
  const mergedScale = useTransform(progress, [0.55, 0.7], [0.96, 1]);

  return (
    <div className="relative h-[190px] w-full max-w-[420px] sm:h-[200px]">
      <motion.div className="absolute inset-0" style={{ x: leftX, opacity: rawOpacity }}>
        <RawListing title={pair.title} source={pair.left} />
      </motion.div>
      <motion.div className="absolute inset-0" style={{ x: rightX, opacity: rawOpacity }}>
        <RawListing title={pair.title} source={pair.right} />
      </motion.div>
      <motion.div
        className="absolute inset-0"
        style={{ opacity: mergedOpacity, scale: mergedScale }}
      >
        {pair.event ? (
          <LandingEventCard event={pair.event} now={now} highlightSources className="h-full" />
        ) : (
          <div className="flex h-full flex-col gap-3 rounded-lg border border-white/12 bg-card/80 p-4 backdrop-blur-md">
            <h3 className="text-[17px] font-semibold leading-snug">{pair.title}</h3>
            <div className="mt-auto flex flex-wrap gap-1.5">
              <SourcePill name={pair.left.name} highlight />
              <SourcePill name={pair.right.name} highlight />
            </div>
          </div>
        )}
      </motion.div>
      {pair.example && (
        <p className="absolute -bottom-7 inset-x-0 text-center font-mono text-[12px] text-muted-foreground">
          Illustration — no merged listing is open right now.
        </p>
      )}
    </div>
  );
}
