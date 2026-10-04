import { Link } from "@tanstack/react-router";
import { motion, useTransform, type MotionValue } from "motion/react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type FeatureChipProps = {
  icon: ReactNode;
  title: string;
  subtitle: string;
  to: "/search";
  search?: { q?: string; category?: string };
  /** Hero scroll progress; chips drift outward and fade across p 0 → 0.2. */
  progress?: MotionValue<number> | undefined;
  /** Outward drift in px at the end of the fade. */
  drift: [number, number];
  className?: string;
};

export function FeatureChip({
  icon,
  title,
  subtitle,
  to,
  search,
  progress,
  drift,
  className,
}: FeatureChipProps) {
  return (
    <ChipShell progress={progress} drift={drift} className={className}>
      <Link
        to={to}
        search={search as never}
        className="glass !bg-[oklch(0.14_0.012_160/0.62)] group flex items-center gap-3 rounded-[14px] p-3 pr-5 text-left text-white transition-transform duration-150 ease-out hover:-translate-y-0.5"
      >
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-signal [&_svg]:size-4">
          {icon}
        </span>
        <span className="block">
          <span className="block text-[14px] font-medium leading-tight">{title}</span>
          <span className="block text-[12px] leading-tight text-white/70">{subtitle}</span>
        </span>
      </Link>
    </ChipShell>
  );
}

function ChipShell({
  progress,
  drift,
  className,
  children,
}: {
  progress?: MotionValue<number> | undefined;
  drift: [number, number];
  className?: string | undefined;
  children: ReactNode;
}) {
  if (!progress) return <div className={cn("absolute", className)}>{children}</div>;
  return (
    <DriftingShell progress={progress} drift={drift} className={className}>
      {children}
    </DriftingShell>
  );
}

function DriftingShell({
  progress,
  drift,
  className,
  children,
}: {
  progress: MotionValue<number>;
  drift: [number, number];
  className?: string | undefined;
  children: ReactNode;
}) {
  const opacity = useTransform(progress, [0, 0.2], [1, 0]);
  const x = useTransform(progress, [0, 0.2], [0, drift[0]]);
  const y = useTransform(progress, [0, 0.2], [0, drift[1]]);
  const pointerEvents = useTransform(opacity, (v) => (v < 0.05 ? "none" : "auto"));
  return (
    <motion.div className={cn("absolute", className)} style={{ opacity, x, y, pointerEvents }}>
      {children}
    </motion.div>
  );
}
