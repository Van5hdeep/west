import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

type SettingsRowProps = {
  label: string;
  description?: ReactNode;
  children: ReactNode;
  /** `htmlFor` target, when the control is a single labelled input. */
  htmlFor?: string;
  className?: string;
};

/** Two columns from 768 px: label and help on the left, controls on the right. */
export function SettingsRow({
  label,
  description,
  children,
  htmlFor,
  className,
}: SettingsRowProps) {
  return (
    <div
      className={cn(
        "grid gap-4 border-b border-border py-6 last:border-b-0 md:grid-cols-[320px_minmax(0,1fr)] md:gap-10",
        className,
      )}
    >
      <div>
        <label htmlFor={htmlFor} className="text-[14px] font-semibold">
          {label}
        </label>
        {description && <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** A "Saved" toast after the last change in a burst, so dragging through options is not noisy. */
export function useSavedToast(delay = 600) {
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => toast("Saved"), delay);
  }, [delay]);
}

export function SoonPill() {
  return (
    <span className="ml-2 rounded-full bg-iris-2/20 px-2 py-0.5 align-middle text-[11px] font-medium text-foreground">
      Soon
    </span>
  );
}
