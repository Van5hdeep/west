import { useState } from "react";

import { cn } from "@/lib/utils";

export function SourceLogo({
  source,
  logoUrl,
  className,
}: {
  source: string;
  logoUrl?: string | undefined;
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
