import { Globe, MapPin, ShieldCheck, Users } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { cn } from "@/lib/utils";
import { deadlineStatus, type DeadlineTone } from "@/lib/opportunities";
import type { Mode } from "@/data/opportunities";

const baseChip =
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none";

export function EventBadge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(baseChip, "border-border bg-secondary text-secondary-foreground", className)}
    >
      {children}
    </span>
  );
}

const toneStyles: Record<DeadlineTone, string> = {
  closed: "border-border bg-muted text-muted-foreground",
  urgent: "border-urgent/25 bg-urgent-soft text-urgent",
  soon: "border-warn/25 bg-warn-soft text-warn",
  open: "border-ok/20 bg-ok-soft text-ok",
};

export function DeadlineBadge({
  deadline,
  className,
}: {
  deadline?: string | undefined;
  className?: string | undefined;
}) {
  const status = deadlineStatus(deadline);
  return (
    <span className={cn(baseChip, toneStyles[status.tone], className)}>
      <span
        className={cn(
          "size-1.5 rounded-full bg-current",
          status.tone === "urgent" && "animate-pulse",
        )}
      />
      {status.label}
    </span>
  );
}

export function TechnologyTag({ label }: { label: string }) {
  return (
    <Link
      to="/explore"
      search={{ q: label }}
      className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
    >
      {label}
    </Link>
  );
}

export function ModeBadge({ mode }: { mode: Mode }) {
  const icon =
    mode === "Online" ? (
      <Globe className="size-3" />
    ) : mode === "Offline" ? (
      <MapPin className="size-3" />
    ) : (
      <Users className="size-3" />
    );
  return (
    <span className={cn(baseChip, "border-signal/20 bg-signal-soft text-signal")}>
      {icon}
      {mode}
    </span>
  );
}

export function SourceLogo({
  source,
  logoUrl,
  className,
}: {
  source: string;
  logoUrl?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const fallback = source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  if (!logoUrl || failed) {
    return (
      <span
        className={cn(
          "inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-secondary text-[9px] font-bold text-secondary-foreground",
          className,
        )}
        aria-label={`${source} logo`}
      >
        {fallback}
      </span>
    );
  }

  return (
    <img
      src={logoUrl}
      alt=""
      width={20}
      height={20}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn(
        "size-5 shrink-0 rounded-md border border-border bg-background object-contain",
        className,
      )}
    />
  );
}

export function SourceBadge({
  source,
  logoUrl,
  verified,
}: {
  source: string;
  logoUrl?: string;
  verified?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-2 py-1 text-[11px] text-muted-foreground">
      <SourceLogo source={source} logoUrl={logoUrl} />
      <span>
        Source: <span className="font-medium text-foreground/80">{source}</span>
      </span>
      {verified && (
        <span className="inline-flex items-center gap-1 text-ok" title="Verified source">
          <ShieldCheck className="size-3.5" />
          <span className="font-medium">Verified Source</span>
        </span>
      )}
    </span>
  );
}
