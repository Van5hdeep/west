import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

import { useReducedMotionSafe } from "./use-reduced-motion-safe";

type ParallaxLayerProps = {
  children?: ReactNode;
  className?: string;
  /** Distance in px the layer travels in each direction across the viewport pass. */
  range?: number;
};

/** Scroll-linked vertical drift. Static under reduced motion. */
export function ParallaxLayer({ children, className, range = 60 }: ParallaxLayerProps) {
  const reduced = useReducedMotionSafe();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [range, -range]);

  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div ref={ref} className={className} style={{ y }}>
      {children}
    </motion.div>
  );
}
