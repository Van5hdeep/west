import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  sweeping?: boolean;
};

/**
 * WEST mark — a "W" monogram fused with a radar / discovery scanner.
 * The W is built from four scan beams, ringed by faint radar arcs, with an
 * orbiting sweep dot (when `sweeping`) and a pulsing discovery node.
 */
export function WestLogo({ className, sweeping = false }: Props) {
  return (
    <span
      className={cn(
        "relative inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary text-primary-foreground shadow-sm ring-1 ring-inset ring-white/20",
        className,
      )}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        className="size-full"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* radar arcs */}
        <circle cx="16" cy="20" r="11" stroke="currentColor" strokeWidth="1" opacity="0.18" />
        <circle cx="16" cy="20" r="7" stroke="currentColor" strokeWidth="1" opacity="0.28" />

        {/* W monogram built from scan beams */}
        <path
          d="M7 10 L11 24 L16 14 L21 24 L25 10"
          stroke="currentColor"
          strokeWidth="2.4"
          opacity="0.95"
        />

        {/* pulsing discovery node at the W's peak */}
        <circle cx="16" cy="14" r="1.7" fill="currentColor" />

        {/* orbiting sweep */}
        <g
          className={sweeping ? "animate-sweep" : undefined}
          style={{ transformOrigin: "16px 20px" }}
        >
          <line
            x1="16"
            y1="20"
            x2="16"
            y2="8.5"
            stroke="currentColor"
            strokeWidth="1.6"
            opacity="0.85"
          />
          <circle cx="16" cy="8.5" r="1.6" fill="currentColor" />
        </g>
      </svg>
    </span>
  );
}

export function WestWordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center">
      <img
        src="/west-logo.png"
        alt="WEST"
        className={cn(
          "west-logo-wordmark h-10 w-auto max-w-40 object-contain object-left",
          compact && "h-8 max-w-32",
        )}
      />
    </span>
  );
}
