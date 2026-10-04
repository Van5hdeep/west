import { Link } from "@tanstack/react-router";
import { Hourglass } from "lucide-react";

import { Button } from "@/components/ui/button";

import { SOON_FEATURES } from "./nav-config";

/** Shared screen for anything that needs accounts or server storage. */
export function ComingSoon({ feature }: { feature: string }) {
  const known = SOON_FEATURES[feature];
  const title = known?.title ?? "This feature";
  const Icon = known?.icon ?? Hourglass;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-[520px] flex-col items-center justify-center px-4 py-16 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-full bg-iris-2/20 text-foreground [&_svg]:size-6">
        <Icon />
      </span>
      <h1 className="mt-6 font-display text-[28px] font-normal leading-tight tracking-[-0.03em]">
        {title} is on its way
      </h1>
      <p className="mt-4 text-[15px] text-muted-foreground">
        This needs accounts, which WEST doesn't have yet. Everything else works without signing in.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg">
          <Link to="/explore">Back to Explore</Link>
        </Button>
        <Button asChild size="lg" variant="ghost">
          <Link to="/help" hash="getting-started">
            See what works today
          </Link>
        </Button>
      </div>
    </div>
  );
}
