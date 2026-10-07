import { animate, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { useAuthStage } from "./use-auth-stage";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The glass card every auth screen sits in. It arrives from below, grows and shrinks smoothly
 * when its content changes, shakes on errors and fades away on lift-off.
 */
export function AuthCard({ children, className }: { children: ReactNode; className?: string }) {
  const stage = useAuthStage();
  const shakeRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (stage.shakeKey === 0 || stage.staticMode || !shakeRef.current) return;
    const controls = animate(
      shakeRef.current,
      { x: [0, -10, 10, -6, 6, -2, 0] },
      { duration: 0.42, ease: "easeInOut" },
    );
    return () => controls.stop();
  }, [stage.shakeKey, stage.staticMode]);

  const lifting = stage.phase === "lifting";
  const duration = stage.staticMode ? 0.15 : 0.6;

  return (
    <motion.div
      initial={stage.staticMode ? false : { opacity: 0, y: 24 }}
      animate={
        lifting
          ? { opacity: 0, scale: 0.96, y: 0, transition: { duration, ease: EASE } }
          : { opacity: 1, scale: 1, y: 0, transition: { duration, delay: 0.35, ease: EASE } }
      }
    >
      <div ref={shakeRef}>
        <motion.div
          initial={false}
          animate={{ height }}
          transition={{ duration: stage.staticMode ? 0 : 0.35, ease: EASE }}
          className={cn(
            "glass overflow-hidden rounded-[28px] !border-white/10 !bg-[oklch(0.14_0.012_160/0.78)] shadow-[0_30px_120px_-40px_oklch(0.86_0.21_140/0.35)]",
            className,
          )}
        >
          <div ref={innerRef} className="p-6 sm:p-8">
            {children}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
