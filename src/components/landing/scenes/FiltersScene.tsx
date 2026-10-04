import { AnimatePresence, motion, useMotionValueEvent, type MotionValue } from "motion/react";
import { useMemo, useState } from "react";

import { filterOpportunities, type OpportunityQuery } from "@/lib/opportunities";
import { cn } from "@/lib/utils";

import { explore } from "../links";
import { useNow } from "@/lib/use-now";
import { useLandingData } from "../use-landing-data";
import { LandingEventCard } from "./LandingEventCard";
import { Scene, SceneHeader } from "./Scene";

type Step = { label: string; query: OpportunityQuery };

/** Filters switch on one by one as the scene plays: India, then Free, then AI / ML. */
const STEPS: Step[] = [
  { label: "India", query: { region: ["India"] } },
  { label: "Free", query: { fee: ["Free"] } },
  { label: "AI / ML", query: { themes: ["AI / ML"] } },
];

const THRESHOLDS = [0.2, 0.45, 0.7];

function queryUpTo(stage: number): OpportunityQuery {
  return STEPS.slice(0, stage).reduce<OpportunityQuery>(
    (acc, step) => ({ ...acc, ...step.query }),
    {},
  );
}

export function FiltersScene() {
  return (
    <Scene id="filters" height={200}>
      {(progress) => (
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <SceneHeader
              eyebrow="Filters that matter"
              lines={["India or worldwide.", "Free or paid.", "AI or Web3."]}
              body="Narrow 400+ events to the ones you can actually join."
              link={{
                label: "Try the filters",
                ...explore({ region: "India", fee: "Free", themes: "AI / ML" }),
              }}
            />
          </div>
          <FilterDemo progress={progress} />
        </div>
      )}
    </Scene>
  );
}

function stageFor(progress: number) {
  return THRESHOLDS.filter((t) => progress >= t).length;
}

function FilterDemo({ progress }: { progress: MotionValue<number> }) {
  const { events } = useLandingData();
  const now = useNow(1000);
  const [stage, setStage] = useState(() => stageFor(progress.get()));
  useMotionValueEvent(progress, "change", (p) => {
    const next = stageFor(p);
    setStage((current) => (current === next ? current : next));
  });

  // Count after each step, so every chip shows the number it leaves behind.
  const counts = useMemo(
    () => [
      events.length,
      ...STEPS.map((_, i) => filterOpportunities(queryUpTo(i + 1), events).length),
    ],
    [events],
  );
  const matches = useMemo(
    () => filterOpportunities(queryUpTo(stage), events).slice(0, 5),
    [events, stage],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3" aria-label="Example filters">
        {STEPS.map((step, i) => {
          const active = stage > i;
          return (
            <span
              key={step.label}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[14px] font-medium transition-colors duration-250 ease-out",
                active
                  ? "border-signal bg-signal text-signal-foreground"
                  : "border-white/15 bg-white/5 text-foreground/80",
              )}
            >
              {step.label}
              <span
                className={cn(
                  "font-mono text-[12px]",
                  active ? "text-signal-foreground/80" : "text-muted-foreground",
                )}
              >
                {counts[i + 1]}
              </span>
            </span>
          );
        })}
        <span className="font-mono text-[13px] text-muted-foreground" aria-live="polite">
          {counts[stage]} of {events.length} open
        </span>
      </div>

      <ul className="relative flex min-h-[420px] flex-col gap-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {matches.map((event) => (
            <motion.li
              key={event.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
            >
              <LandingEventCard event={event} now={now} dense className="py-3" />
            </motion.li>
          ))}
        </AnimatePresence>
        {matches.length === 0 && (
          <li className="rounded-lg border border-white/12 p-6 text-[15px] text-muted-foreground">
            No open hackathons match these three filters right now.
          </li>
        )}
      </ul>
    </div>
  );
}
