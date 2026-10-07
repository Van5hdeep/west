import { AnimatePresence, motion } from "motion/react";

import { useAuthStage } from "./use-auth-stage";

/** Card title + one-line sub. Swaps with a short slide when `id` changes. */
export function AuthHeading({ id, title, sub }: { id: string; title: string; sub: string }) {
  const { staticMode } = useAuthStage();
  const d = staticMode ? 0.15 : 0.22;
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={id}
        initial={{ opacity: 0, y: staticMode ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: staticMode ? 0 : -12 }}
        transition={{ duration: d, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="font-display text-[26px] font-normal leading-[1.1] tracking-[-0.03em] text-foreground sm:text-[28px]">
          {title}
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{sub}</p>
      </motion.div>
    </AnimatePresence>
  );
}
