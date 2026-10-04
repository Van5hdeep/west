import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useMotionValue, useScroll, type MotionValue } from "motion/react";
import { useRef, type CSSProperties, type ReactNode } from "react";

import { TextReveal } from "@/components/motion/TextReveal";
import { useReducedMotionSafe } from "@/components/motion/use-reduced-motion-safe";
import { cn } from "@/lib/utils";

type SceneProps = {
  id: string;
  /** Desktop scroll length in vh; mobile gets 60% of it. */
  height: number;
  className?: string;
  /** Receives scroll progress 0..1 through the scene (always 1 under reduced motion). */
  children: (progress: MotionValue<number>) => ReactNode;
};

/**
 * A pinned scene: tall outer box, sticky 100svh stage, scroll progress handed to the render prop.
 * Under reduced motion it is an ordinary stacked section showing the final state.
 */
export function Scene(props: SceneProps) {
  const reduced = useReducedMotionSafe();
  return reduced ? <StaticScene {...props} /> : <PinnedScene {...props} />;
}

function StaticScene({ id, className, children }: SceneProps) {
  const finished = useMotionValue(1);
  return (
    <section
      id={id}
      className={cn("relative flex items-center px-4 py-24 sm:px-8 md:py-32", className)}
    >
      <div className="mx-auto w-full max-w-[1280px]">{children(finished)}</div>
    </section>
  );
}

function PinnedScene({ id, height, className, children }: SceneProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const style = {
    "--scene-h": `${height}vh`,
    "--scene-h-m": `${Math.round(height * 0.6)}vh`,
  } as CSSProperties;

  return (
    <section
      id={id}
      ref={ref}
      style={style}
      className="relative h-[var(--scene-h-m)] md:h-[var(--scene-h)]"
    >
      <div
        className={cn(
          "sticky top-0 flex h-[100svh] items-center overflow-hidden px-4 sm:px-8",
          className,
        )}
      >
        <div className="mx-auto w-full max-w-[1280px]">{children(scrollYProgress)}</div>
      </div>
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="text-eyebrow inline-flex items-center rounded-full border border-signal/25 bg-signal-soft px-3 py-1.5 text-signal">
      {children}
    </span>
  );
}

type SceneLinkProps = {
  label: string;
  to: string;
  search?: Record<string, unknown> | undefined;
};

export function SceneLink({ label, ...target }: SceneLinkProps) {
  return (
    <Link
      {...(target as { to: "/explore" })}
      className="group mt-7 inline-flex items-center gap-2 text-[15px] font-medium text-signal"
    >
      {label}
      <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-1" />
    </Link>
  );
}

type SceneHeaderProps = {
  eyebrow: string;
  lines: string[];
  body: string;
  link?: SceneLinkProps;
  /** Heading size: "column" fits a half-width column, "wide" is for centered scenes. */
  size?: "column" | "wide";
  align?: "left" | "center";
};

export function SceneHeader({
  eyebrow,
  lines,
  body,
  link,
  size = "column",
  align = "left",
}: SceneHeaderProps) {
  return (
    <div className={cn(align === "center" && "mx-auto flex flex-col items-center text-center")}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <TextReveal
        lines={lines}
        className={cn(
          "mt-5 font-display font-normal leading-[1.08] tracking-[-0.03em] text-foreground",
          size === "column" ? "text-[clamp(28px,3.4vw,48px)]" : "text-[clamp(32px,5vw,64px)]",
        )}
      />
      <p className="mt-5 max-w-[52ch] text-[17px] leading-relaxed text-muted-foreground">{body}</p>
      {link && <SceneLink {...link} />}
    </div>
  );
}
