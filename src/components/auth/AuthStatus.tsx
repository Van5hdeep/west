import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { OrbitIllustration } from "./OrbitIllustration";

/** "Signing you in…" while a link or Google return is being verified. */
export function VerifyingCard({ title }: { title: string }) {
  return (
    <div className="py-4 text-center" role="status" aria-live="polite">
      <OrbitIllustration pulse />
      <h1 className="mt-2 font-display text-[24px] font-normal tracking-[-0.03em]">{title}</h1>
      <p className="mt-2 text-[14px] text-muted-foreground">This only takes a moment.</p>
    </div>
  );
}

/** A link that expired, was already used, or never completed. */
export function ProblemCard({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <div className="text-center" role="alert">
      <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-[oklch(0.65_0.22_25/0.14)] text-[oklch(0.78_0.16_25)]">
        <TriangleAlert className="size-5" />
      </span>
      <h1 className="mt-4 font-display text-[24px] font-normal tracking-[-0.03em]">{title}</h1>
      <p className="mx-auto mt-2 max-w-[34ch] text-[14px] leading-relaxed text-muted-foreground">
        {body}
      </p>
      <div className="mt-6 flex flex-col gap-3">{children}</div>
    </div>
  );
}
