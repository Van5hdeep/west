import { motion, type Variants } from "motion/react";
import { Children, type ReactNode } from "react";

import { useReducedMotionSafe } from "./use-reduced-motion-safe";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

type StaggerProps = {
  children: ReactNode;
  className?: string;
  itemClassName?: string;
};

/** Children rise in 60 ms apart once the group enters the viewport. */
export function Stagger({ children, className, itemClassName }: StaggerProps) {
  const reduced = useReducedMotionSafe();

  if (reduced) {
    return (
      <div className={className}>
        {Children.map(children, (child) => (
          <div className={itemClassName}>{child}</div>
        ))}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
    >
      {Children.map(children, (child) => (
        <motion.div className={itemClassName} variants={item}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}
