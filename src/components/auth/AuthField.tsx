import { CircleAlert } from "lucide-react";
import { forwardRef, type ComponentProps, type ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type AuthFieldProps = Omit<ComponentProps<"input">, "id"> & {
  id: string;
  label: string;
  error?: string | undefined;
  hint?: string;
  /** Shown on the label row, right-aligned (e.g. "Forgot password?"). */
  labelRight?: ReactNode;
  /** Shown inside the input, right edge (e.g. the show-password toggle). */
  trailing?: ReactNode;
};

/** Label above, input below, hint or error under it, all wired for screen readers. */
export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(function AuthField(
  { id, label, error, hint, labelRight, trailing, className, ...props },
  ref,
) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id} className="text-[13px] font-medium text-white/85">
          {label}
        </Label>
        {labelRight}
      </div>
      <div className="relative mt-2">
        <Input
          id={id}
          ref={ref}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-12 border-white/12 bg-white/[0.05] text-[16px] text-white placeholder:text-white/40 sm:text-[15px]",
            trailing && "pr-12",
            error && "border-destructive/70",
            className,
          )}
          {...props}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>
        )}
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[oklch(0.78_0.16_25)]"
        >
          <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[12px] text-white/60">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
