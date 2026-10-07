import { useRouterState } from "@tanstack/react-router";
import { animate, motion, useMotionValue, useScroll, type MotionValue } from "motion/react";
import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

import type { GlobeHandle } from "@/components/landing/globe/GlobeCanvas";
import { Orbits, StarField } from "@/components/landing/StarField";
import { useLandingStatic } from "@/components/landing/use-landing-static";

const loadGlobeCanvas = () => import("@/components/landing/globe/GlobeCanvas");
const GlobeCanvas = lazy(() => loadGlobeCanvas().then((m) => ({ default: m.GlobeCanvas })));

// Start fetching the WebGL code and the land mask the moment this bundle runs, in parallel with
// hydration, so the live Earth is ready as soon as possible and the still poster is on screen
// for as short a time as possible.
if (typeof window !== "undefined") {
  void loadGlobeCanvas();
  const mask = new Image();
  mask.src = "/globe/earth-mask.webp";
}

export type GlobeMode = "landing" | "auth" | "off";

type GlobeContextValue = {
  mode: GlobeMode;
  /** The one shared canvas. Null until WebGL is up (or when the scene is a still image). */
  handleRef: RefObject<GlobeHandle | null>;
  /** Increments each time the canvas draws its first frame, so controllers can push their values. */
  readyKey: number;
  /** Reduced motion, "Landing animation" off, or no WebGL: only the poster is shown. */
  staticMode: boolean;
  /** Fades the Earth, its orbits and the poster (the landing hero scrolls it away). */
  globeOpacity: MotionValue<number>;
  /** The green horizon glow. */
  horizon: MotionValue<number>;
};

const GlobeContext = createContext<GlobeContextValue | null>(null);

export function useGlobe(): GlobeContextValue {
  const ctx = useContext(GlobeContext);
  if (!ctx) throw new Error("useGlobe must be used inside <GlobeProvider>");
  return ctx;
}

const AUTH_PATHS = ["/login", "/signup", "/forgot-password", "/reset-password", "/auth"];

function modeFor(pathname: string): GlobeMode {
  if (pathname === "/") return "landing";
  if (AUTH_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return "auth";
  return "off";
}

/**
 * Owns the Earth. The landing hero and the auth screens both steer this one canvas, so moving
 * between them swaps the page content while the globe keeps spinning (no new canvas, no poster
 * flash). Elsewhere in the app the layer is not rendered at all.
 */
export function GlobeProvider({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const mode = modeFor(pathname);
  const isStatic = useLandingStatic();

  const [armed, setArmed] = useState(false);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [readyKey, setReadyKey] = useState(0);
  const staticMode = isStatic || fallback;

  const handleRef = useRef<GlobeHandle | null>(null);
  const globeOpacity = useMotionValue(1);
  const horizon = useMotionValue(1);
  const calm = useMotionValue(mode === "auth" ? 1 : 0);
  const { scrollYProgress } = useScroll();

  const active = mode !== "off";

  // The text-calming veil is for the auth screens only; ease it when the mode changes.
  useEffect(() => {
    const controls = animate(calm, mode === "auth" ? 1 : 0, { duration: 0.8, ease: "easeOut" });
    return () => controls.stop();
  }, [mode, calm]);

  // Bring the live Earth up straight away (no idle wait). The poster is only a placeholder.
  useEffect(() => {
    if (active && !isStatic) setArmed(true);
  }, [active, isStatic]);

  // Leaving the pages that show the Earth releases the WebGL context.
  useEffect(() => {
    if (!active) {
      setArmed(false);
      setReady(false);
    }
  }, [active]);

  const onReady = useCallback(() => {
    setReady(true);
    setReadyKey((k) => k + 1);
  }, []);

  const value = useMemo<GlobeContextValue>(
    () => ({ mode, handleRef, readyKey, staticMode, globeOpacity, horizon }),
    [mode, readyKey, staticMode, globeOpacity, horizon],
  );

  return (
    <GlobeContext.Provider value={value}>
      {children}
      {active && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[oklch(0.08_0.01_160)]"
        >
          <StarField
            orbits={false}
            {...(mode === "landing" && !isStatic ? { progress: scrollYProgress } : {})}
          />
          <motion.div
            className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_100%,oklch(0.20_0.04_150)_0%,oklch(0.08_0.01_160/0)_70%)]"
            style={{ opacity: horizon }}
          />
          <motion.div className="absolute inset-0" style={{ opacity: globeOpacity }}>
            {mode === "landing" && <Orbits />}
            <img
              src="/globe/poster.webp"
              alt=""
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 size-full object-cover object-bottom transition-opacity duration-200"
              style={{ opacity: ready && !staticMode ? 0 : 1 }}
            />
            {armed && !staticMode && (
              <Suspense fallback={null}>
                <GlobeCanvas
                  ref={handleRef}
                  // Hidden until its first complete frame (land texture loaded), then crossfaded in
                  // over the poster, so there is never a blank or half-drawn globe.
                  className={`absolute inset-0 transition-opacity duration-200 ${
                    ready ? "opacity-100" : "opacity-0"
                  }`}
                  onReady={onReady}
                  onFallback={() => {
                    setFallback(true);
                    setReady(false);
                  }}
                />
              </Suspense>
            )}
          </motion.div>
          {/* Calms the Earth behind the auth form; the poster and the canvas get the same veil. */}
          <motion.div
            className="absolute inset-0 bg-[linear-gradient(to_bottom,oklch(0.08_0.01_160/0.55),oklch(0.08_0.01_160/0.2)_60%,oklch(0.08_0.01_160/0.35))]"
            style={{ opacity: calm }}
          />
        </div>
      )}
    </GlobeContext.Provider>
  );
}
