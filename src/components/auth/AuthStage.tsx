import { Link } from "@tanstack/react-router";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from "motion/react";
import { ArrowRight, BellRing, Bookmark, Star } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { WestWordmark } from "@/components/brand/WestWordmark";
import { useGlobe } from "@/components/globe/GlobeProvider";
import { useSpinBoost } from "@/components/landing/use-spin-boost";
import { TextReveal } from "@/components/motion/TextReveal";

import { AuthStageContext, type AuthStageApi, type StagePhase } from "./use-auth-stage";

const EASE = [0.22, 1, 0.36, 1] as const;
const REST_SPEED = 0.12;
const WARP_SPEED = 3.2;
const REST_GLOW = 1.2;
const LIFT_MS = 750;

const CHIPS = [
  { icon: Bookmark, title: "Saved on every device", subtitle: "Pick up where you left off" },
  { icon: Star, title: "Star your shortlist", subtitle: "Pin what matters most" },
  { icon: BellRing, title: "Deadline reminders", subtitle: "Before registration closes" },
] as const;

function BenefitChip({
  icon: Icon,
  title,
  subtitle,
  index,
  still,
}: (typeof CHIPS)[number] & { index: number; still: boolean }) {
  const body = (
    <div className="glass flex items-center gap-3 rounded-[14px] !bg-[oklch(0.14_0.012_160/0.82)] p-3 pr-5 text-white">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-signal [&_svg]:size-4">
        <Icon />
      </span>
      <span className="block">
        <span className="block text-[14px] font-medium leading-tight">{title}</span>
        <span className="block text-[12px] leading-tight text-white/80">{subtitle}</span>
      </span>
    </div>
  );
  if (still)
    return <div style={{ marginLeft: index === 1 ? 32 : index === 2 ? 8 : 0 }}>{body}</div>;
  return (
    <motion.div
      initial={{ opacity: 0, x: -40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, delay: 0.7 + index * 0.12, ease: EASE }}
      style={{ marginLeft: index === 1 ? 32 : index === 2 ? 8 : 0 }}
    >
      <motion.div
        animate={{ y: [0, -4, 0, 4, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: index * 1.3 }}
      >
        {body}
      </motion.div>
    </motion.div>
  );
}

/**
 * The scene behind every auth screen: the landing page's night sky, horizon glow and spinning
 * Earth, the wordmark sweep, and the benefit chips. Screens render into the card slot and talk
 * to the scene through useAuthStage().
 */
export function AuthStage({ children }: { children: ReactNode }) {
  // The Earth, stars and horizon belong to <GlobeProvider> and stay mounted from the landing page,
  // so this stage only steers them.
  const { handleRef, readyKey, staticMode, globeOpacity, horizon } = useGlobe();

  const [phase, setPhase] = useState<StagePhase>("idle");
  const [busy, setBusy] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const focused = useRef(false);
  const warping = useRef(false);

  // Scene values. Everything the globe reads is a motion value so one function applies them all.
  const glow = useMotionValue(REST_GLOW);
  const offset = useMotionValue(0); // fraction of stage height, positive = lower
  const scale = useMotionValue(1);
  const dim = useMotionValue(1);
  const baseSpeed = useMotionValue(REST_SPEED);

  const applyRef = useRef<() => void>(() => {});
  const spin = useSpinBoost(() => applyRef.current());

  const apply = useCallback(() => {
    const globe = handleRef.current;
    if (!globe) return;
    globe.setTargetSpeed(baseSpeed.get() + spin.get());
    globe.setGlow(glow.get());
    globe.setDim(dim.get());
    globe.setOffsetY(offset.get() * (stageRef.current?.clientHeight ?? 0));
    globe.setScale(scale.get());
  }, [baseSpeed, glow, dim, offset, scale, spin, handleRef]);
  applyRef.current = apply;

  useMotionValueEvent(glow, "change", apply);
  useMotionValueEvent(offset, "change", apply);
  useMotionValueEvent(scale, "change", apply);
  useMotionValueEvent(dim, "change", apply);
  useMotionValueEvent(baseSpeed, "change", apply);

  const glide = useCallback(
    (value: typeof glow, to: number, duration = 0.6) => {
      animate(value, to, { duration: staticMode ? 0 : duration, ease: EASE });
    },
    [staticMode],
  );

  // Take over the shared Earth from wherever the previous page left it (the landing hero may be
  // mid-spin), and ease to this screen's resting look. No new canvas, so nothing restarts.
  useEffect(() => {
    const now = handleRef.current?.getControls();
    const height = stageRef.current?.clientHeight || window.innerHeight;
    if (now) {
      glow.set(now.glow);
      dim.set(now.dim);
      offset.set(now.offsetY / height);
      scale.set(now.scale);
      baseSpeed.set(now.speed);
    }
    const t = { duration: staticMode ? 0 : 0.9, ease: EASE } as const;
    const running = [
      animate(glow, REST_GLOW, t),
      animate(dim, 1, t),
      animate(offset, 0, t),
      animate(scale, 1, t),
      animate(baseSpeed, REST_SPEED, t),
      animate(globeOpacity, 1, t),
      animate(horizon, 1, t),
    ];
    return () => running.forEach((c) => c.stop());
    // Once, when the stage mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A cold load: the canvas arrives after this stage, so push our values when it is ready.
  useEffect(() => {
    apply();
  }, [readyKey, apply]);

  const api = useMemo<AuthStageApi>(
    () => ({
      staticMode,
      phase,
      busy,
      shakeKey,
      boost: (amount) => {
        if (staticMode) return;
        spin.push(Math.min(0.8, spin.get() + amount));
      },
      focus: (on) => {
        focused.current = on;
        if (!warping.current) glide(glow, on ? 1.35 : REST_GLOW, 0.3);
      },
      warp: () => {
        warping.current = true;
        setBusy(true);
        glide(baseSpeed, WARP_SPEED);
        glide(glow, 1.8);
      },
      settle: () => {
        warping.current = false;
        setBusy(false);
        setPhase("idle");
        glide(baseSpeed, REST_SPEED, 0.8);
        glide(glow, focused.current ? 1.35 : REST_GLOW, 0.8);
        glide(dim, 1, 0.8);
        glide(offset, 0, 0.8);
      },
      liftOff: () => {
        setPhase("lifting");
        glide(glow, 0.4, 0.7);
        glide(dim, 0.5, 0.7);
        glide(offset, 0.08, 0.7);
        glide(baseSpeed, 0.4, 0.7);
        return new Promise<void>((resolve) => setTimeout(resolve, staticMode ? 150 : LIFT_MS));
      },
      shake: () => setShakeKey((k) => k + 1),
    }),
    [staticMode, phase, busy, shakeKey, spin, glide, glow, dim, offset, baseSpeed],
  );

  // Wordmark sweep (same clip as the landing hero), driven by one value.
  const sweep = useMotionValue(staticMode ? 1 : 0);
  useEffect(() => {
    if (staticMode) {
      sweep.set(1);
      return;
    }
    const controls = animate(sweep, 1, { duration: 0.9, delay: 0.15, ease: EASE });
    return () => controls.stop();
  }, [staticMode, sweep]);
  const clipPath = useTransform(
    sweep,
    (r) => `inset(-80px calc(${(1 - r) * 100}% - ${r * 80}px) -80px -80px)`,
  );

  const lifting = phase === "lifting";
  const leave = {
    opacity: lifting ? 0 : 1,
    scale: lifting ? 1.6 : 1,
    filter: lifting ? "blur(8px)" : "blur(0px)",
  };

  return (
    <AuthStageContext.Provider value={api}>
      <div
        ref={stageRef}
        className="dark relative isolate min-h-[100svh] overflow-hidden text-foreground"
      >
        <header className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center justify-between px-4 sm:px-8">
          <Link to="/" aria-label="WEST home" className="text-white lg:invisible">
            <WestWordmark className="w-24" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[14px] font-medium text-white/75 transition-colors hover:text-white"
          >
            <span className="sm:hidden">Home</span>
            <span className="hidden sm:inline">Back to home</span>
            <ArrowRight className="size-4" />
          </Link>
        </header>

        <main className="mx-auto grid w-full max-w-[1280px] items-start gap-12 px-4 pb-[24svh] pt-2 sm:px-8 lg:grid-cols-[1fr_440px] lg:items-start lg:gap-16 lg:pb-12 lg:pt-0">
          <motion.div
            className="hidden flex-col items-start lg:mt-[3vh] lg:flex"
            animate={leave}
            transition={{ duration: staticMode ? 0.15 : 0.7, ease: EASE }}
          >
            <motion.div className="w-[min(520px,40vw)]" style={staticMode ? {} : { clipPath }}>
              <WestWordmark glow fill="oklch(0.97 0.01 140)" className="w-full" />
            </motion.div>
            <p className="text-eyebrow mt-8 text-signal">Your WEST account</p>
            <TextReveal
              as="p"
              lines={["Every open hackathon.", "Now on every device."]}
              className="mt-3 font-display text-[clamp(32px,3.6vw,52px)] font-light leading-[1.04] tracking-[-0.04em]"
            />
            <div className="mt-8 flex flex-col gap-3">
              {CHIPS.map((chip, index) => (
                <BenefitChip key={chip.title} {...chip} index={index} still={staticMode} />
              ))}
            </div>
          </motion.div>

          <div className="mx-auto w-full max-w-[440px] lg:ml-auto lg:mr-0">{children}</div>
        </main>
      </div>
    </AuthStageContext.Provider>
  );
}
