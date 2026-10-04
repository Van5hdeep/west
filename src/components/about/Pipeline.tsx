import { motion, useScroll, useTransform } from "motion/react";
import { Eraser, GitMerge, Radar, ScanSearch } from "lucide-react";
import { useRef } from "react";

import { Stagger } from "@/components/motion/Stagger";
import { useReducedMotionSafe } from "@/components/motion/use-reduced-motion-safe";

export type PipelineStat = { crawl: string; understand: string; merge: string; expire: string };

const STEPS = [
  {
    id: "crawl",
    title: "Crawl",
    icon: Radar,
    body: "Source adapters read public listing pages and APIs every three hours, and web discovery follows company event pages and news.",
  },
  {
    id: "understand",
    title: "Understand",
    icon: ScanSearch,
    body: "Each listing becomes one record: dates, place, mode, fee, prize and themes are read from what the listing says.",
  },
  {
    id: "merge",
    title: "Merge",
    icon: GitMerge,
    body: "The same hackathon on two platforms becomes one entry that keeps every link.",
  },
  {
    id: "expire",
    title: "Expire",
    icon: Eraser,
    body: "When registration closes, the listing leaves the index on its own. Nothing stale piles up.",
  },
] as const;

/** Four cards on a line that draws itself as you scroll (static under reduced motion). */
export function Pipeline({ stats }: { stats: PipelineStat }) {
  const reduced = useReducedMotionSafe();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const draw = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div ref={ref} className="relative">
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 top-[34px] hidden h-px bg-border lg:block"
      >
        <motion.div
          className="h-full origin-left bg-signal"
          style={reduced ? { scaleX: 1 } : { scaleX: draw }}
        />
      </div>
      <Stagger className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <article key={step.id} className="h-full rounded-lg border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex size-[44px] items-center justify-center rounded-full border border-border bg-background text-signal">
                  <Icon className="size-5" />
                </span>
                <span className="font-mono text-[12px] text-muted-foreground">0{index + 1}</span>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold">{step.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{step.body}</p>
              <p className="mt-4 font-mono text-[13px] text-foreground">{stats[step.id]}</p>
            </article>
          );
        })}
      </Stagger>
    </div>
  );
}
