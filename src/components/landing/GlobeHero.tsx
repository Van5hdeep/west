import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion, useMotionValueEvent, useScroll, useTransform, useVelocity } from "motion/react";
import { ArrowDown, ArrowUpRight, CalendarClock, Globe2, Radio, Tags } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";

import { WestWordmark } from "@/components/brand/WestWordmark";
import { Button } from "@/components/ui/button";
import { useGlobe } from "@/components/globe/GlobeProvider";
import { fetchCrawlerStatus } from "@/lib/api";

import { FeatureChip } from "./FeatureChip";
import { explore } from "./links";
import { TryWestLink } from "./TryWestLink";
import { useSpinBoost } from "./use-spin-boost";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress of p through [a, b], clamped to 0..1. */
const seg = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));

/** Target spin in rad/s along the 02-UI-SPEC storyboard. */
function speedFor(p: number) {
  if (p < 0.2) return lerp(0.08, 0.6, seg(p, 0, 0.2));
  if (p < 0.45) return lerp(0.6, 3.2, seg(p, 0.2, 0.45) ** 2);
  if (p < 0.65) return 3.2;
  if (p < 0.85) return lerp(3.2, 0.4, seg(p, 0.65, 0.85));
  return lerp(0.4, 0.08, seg(p, 0.85, 1));
}
const glowFor = (p: number) => lerp(1, 1.8, seg(p, 0.2, 0.45)) - 0.8 * seg(p, 0.65, 0.85);
const dimFor = (p: number) => 1 - 0.3 * seg(p, 0.65, 0.85) - 0.5 * seg(p, 0.85, 1);
const sinkFor = (p: number) => 0.08 * seg(p, 0.65, 0.85);
const dollyFor = (p: number) => 1 + 0.06 * seg(p, 0, 0.45);

export function GlobeHero() {
  // The Earth itself lives in <GlobeProvider>; this hero only steers it as you scroll.
  const { handleRef, readyKey, staticMode: isStatic, globeOpacity, horizon } = useGlobe();

  const wrapperRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const applyRef = useRef<() => void>(() => {});
  // Scroll-velocity boost: gone ~400 ms after scrolling stops.
  const boost = useSpinBoost(() => applyRef.current());

  const { scrollYProgress: progress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end end"],
  });
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);

  const apply = useCallback(() => {
    const globe = handleRef.current;
    if (!globe) return;
    const p = progress.get();
    const stageHeight = stageRef.current?.clientHeight ?? 0;
    globe.setTargetSpeed(speedFor(p) + boost.get());
    globe.setGlow(glowFor(p));
    globe.setDim(dimFor(p));
    globe.setOffsetY(sinkFor(p) * stageHeight);
    globe.setScale(dollyFor(p));
  }, [progress, boost, handleRef]);
  applyRef.current = apply;

  // The canvas may finish loading after this hero mounted (or already be running from the auth page).
  useEffect(() => {
    apply();
  }, [readyKey, apply]);

  useMotionValueEvent(progress, "change", apply);

  useMotionValueEvent(velocity, "change", (v) => {
    boost.push(Math.max(boost.get(), Math.min(Math.abs(v) / 2000, 1)));
  });

  const { data: stats } = useQuery({ queryKey: ["crawler-status"], queryFn: fetchCrawlerStatus });
  const indexed = stats?.indexed ? `${Math.floor(stats.indexed / 10) * 10}+` : "400+";

  // Storyboard transforms: motion values only, no React state per frame.
  const fade = useTransform(progress, [0, 0.2], [1, 0]);
  const reveal = useTransform(progress, [0.2, 0.45], [0, 1]);
  const clipPath = useTransform(
    reveal,
    (r) => `inset(-80px calc(${(1 - r) * 100}% - ${r * 80}px) -80px -80px)`,
  );
  const exitScale = useTransform(progress, [0.65, 0.85], [1, 1.6]);
  const exitOpacity = useTransform(progress, [0.65, 0.85], [1, 0]);
  const exitBlur = useTransform(progress, [0.65, 0.85], [0, 8]);
  // "none" at rest so the wordmark is not kept in a filtered (resampled) layer.
  const exitFilter = useTransform(exitBlur, (b) => (b > 0 ? `blur(${b}px)` : "none"));
  // As the act ends the Earth and its horizon glow fade into the star field, so there is no seam
  // where Act 2 begins. Without the pinned scroll story the fade follows the page scroll instead.
  const fadeEarth = useCallback(() => {
    const out = isStatic
      ? seg(scrollY.get(), window.innerHeight * 0.5, window.innerHeight)
      : seg(progress.get(), 0.8, 1);
    globeOpacity.set(1 - out);
    horizon.set(1 - out);
  }, [isStatic, scrollY, progress, globeOpacity, horizon]);
  useMotionValueEvent(progress, "change", fadeEarth);
  useMotionValueEvent(scrollY, "change", fadeEarth);
  useEffect(() => {
    fadeEarth();
  }, [fadeEarth]);

  const chipProgress = isStatic ? undefined : progress;

  return (
    <section
      ref={wrapperRef}
      className={isStatic ? "relative h-[100svh]" : "relative h-[320vh]"}
      aria-labelledby="landing-title"
    >
      <motion.div
        ref={stageRef}
        className={
          isStatic ? "relative h-full overflow-hidden" : "sticky top-0 h-[100svh] overflow-hidden"
        }
      >
        <h1 id="landing-title" className="sr-only">
          WEST — every open hackathon in one index
        </h1>

        <motion.div
          key={isStatic ? "eyebrow-static" : "eyebrow-live"}
          className="absolute inset-x-0 top-[96px] flex justify-center sm:top-[104px]"
          style={isStatic ? {} : { opacity: fade }}
        >
          <p className="text-eyebrow glass !bg-[oklch(0.14_0.012_160/0.62)] rounded-full px-4 py-2 text-white/80">
            Every open hackathon. One index.
          </p>
        </motion.div>

        <div className="pointer-events-none absolute inset-x-0 top-[24%] flex justify-center sm:top-[36%]">
          <motion.div
            key={isStatic ? "wordmark-static" : "wordmark-live"}
            className="w-[86vw] max-w-[1100px] -translate-y-1/2 sm:w-[78vw]"
            style={
              isStatic
                ? {}
                : { clipPath, scale: exitScale, opacity: exitOpacity, filter: exitFilter }
            }
          >
            <WestWordmark glow fill="oklch(0.97 0.01 140)" className="w-full" />
          </motion.div>
        </div>

        <FeatureChip
          className="left-4 top-[46%] sm:left-[8%] sm:top-[30%]"
          icon={<Radio />}
          title={`${indexed} open hackathons`}
          subtitle="Indexed live"
          progress={chipProgress}
          drift={[-60, -30]}
          link={explore({})}
        />
        <FeatureChip
          className="hidden sm:left-[14%] sm:top-[56%] sm:block"
          icon={<CalendarClock />}
          title="Closing-soon first"
          subtitle="Sorted by deadline"
          progress={chipProgress}
          drift={[-70, 20]}
          link={explore({ sort: "Closing Soon" })}
        />
        <FeatureChip
          className="hidden sm:right-[8%] sm:top-[34%] sm:block"
          icon={<Tags />}
          title="Free & paid filters"
          subtitle="Plus themes and mode"
          progress={chipProgress}
          drift={[60, -30]}
          link={explore({ fee: "Free" })}
        />
        <FeatureChip
          className="right-4 top-[58%] sm:right-[14%]"
          icon={<Globe2 />}
          title="India + worldwide"
          subtitle="Online and in person"
          progress={chipProgress}
          drift={[70, 20]}
          link={explore({ region: "India" })}
        />

        <motion.div
          key={isStatic ? "cta-static" : "cta-live"}
          className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-4 sm:bottom-10"
          style={isStatic ? {} : { opacity: fade }}
        >
          <Button asChild size="lg" trailingIcon={<ArrowUpRight />}>
            <TryWestLink>Try WEST</TryWestLink>
          </Button>
          <span className="text-eyebrow inline-flex items-center gap-2 text-white/60">
            Scroll <ArrowDown className="size-3.5 motion-safe:animate-bounce" />
          </span>
        </motion.div>
      </motion.div>
    </section>
  );
}
