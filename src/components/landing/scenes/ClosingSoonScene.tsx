import { motion, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { useReducedMotionSafe } from "@/components/motion/use-reduced-motion-safe";

import { explore } from "../links";
import { useNow } from "@/lib/use-now";
import { useLandingData } from "../use-landing-data";
import { LandingEventCard } from "./LandingEventCard";
import { Scene, SceneHeader } from "./Scene";

export function ClosingSoonScene() {
  const { events } = useLandingData();
  const soonest = events.slice(0, 8);

  return (
    <Scene id="closing" height={250}>
      {(progress) => (
        <div className="flex flex-col gap-8">
          <SceneHeader
            eyebrow="Closing soon"
            lines={["Sorted by the deadline", "you can't miss."]}
            body="Every list starts with what closes next."
            link={{ label: "Browse closing soon", ...explore({ sort: "Closing Soon" }) }}
          />
          <Rail progress={progress} events={soonest} />
        </div>
      )}
    </Scene>
  );
}

function Rail({
  progress,
  events,
}: {
  progress: MotionValue<number>;
  events: ReturnType<typeof useLandingData>["events"];
}) {
  const reduced = useReducedMotionSafe();
  const now = useNow(1000);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [shift, setShift] = useState(0);

  useEffect(() => {
    const measure = () => {
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (viewport && track) setShift(Math.max(0, track.scrollWidth - viewport.clientWidth));
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (viewportRef.current) observer.observe(viewportRef.current);
    if (trackRef.current) observer.observe(trackRef.current);
    return () => observer.disconnect();
  }, [events.length]);

  const x = useTransform(progress, [0.08, 0.92], [0, -shift]);

  const cards = events.length
    ? events.map((event) => (
        <li key={event.id} className="w-[82vw] shrink-0 snap-start sm:w-[340px]">
          <LandingEventCard event={event} now={now} className="h-full" />
        </li>
      ))
    : Array.from({ length: 4 }, (_, i) => (
        <li
          key={i}
          className="h-[170px] w-[82vw] shrink-0 animate-pulse rounded-lg border border-white/12 bg-white/5 sm:w-[340px]"
        />
      ));

  if (reduced) {
    return (
      <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8">
        {cards}
      </ul>
    );
  }

  return (
    <div ref={viewportRef} className="-mx-4 overflow-hidden px-4 sm:-mx-8 sm:px-8">
      <motion.ul ref={trackRef} className="flex w-max gap-4 will-change-transform" style={{ x }}>
        {cards}
      </motion.ul>
    </div>
  );
}
