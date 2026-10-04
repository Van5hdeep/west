import { motion, useInView } from "motion/react";
import { useRef } from "react";

import { cn } from "@/lib/utils";

import { useReducedMotionSafe } from "./use-reduced-motion-safe";

type TextRevealProps = {
  lines: string[];
  className?: string;
  lineClassName?: string;
  as?: "h1" | "h2" | "h3" | "p";
};

/** Each line slides up out of an overflow mask, one after another. */
export function TextReveal({ lines, className, lineClassName, as = "h2" }: TextRevealProps) {
  const reduced = useReducedMotionSafe();
  const ref = useRef<HTMLElement>(null);
  // Watch the heading itself: the moving lines are clipped by their masks, which would hide
  // them from an IntersectionObserver for good.
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const Tag = as;

  return (
    <Tag ref={ref as never} className={className}>
      {lines.map((line, index) => (
        <span key={line} className="block overflow-hidden pb-[0.08em]">
          {reduced ? (
            <span className={cn("block", lineClassName)}>{line}</span>
          ) : (
            <motion.span
              className={cn("block", lineClassName)}
              initial={{ y: "110%" }}
              animate={{ y: inView ? 0 : "110%" }}
              transition={{ duration: 0.8, delay: index * 0.09, ease: [0.22, 1, 0.36, 1] }}
            >
              {line}
            </motion.span>
          )}
        </span>
      ))}
    </Tag>
  );
}
