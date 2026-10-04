import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { TextReveal } from "@/components/motion/TextReveal";
import { Button } from "@/components/ui/button";

import { GlobeSilhouette } from "./GlobeLineArt";
import { explore } from "./links";

export function FinalCta() {
  return (
    <section
      id="cta"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-4 py-24 text-center sm:px-8"
    >
      <GlobeSilhouette />
      <div className="relative z-10 flex flex-col items-center">
        <TextReveal
          as="h2"
          lines={["Find your next", "hackathon."]}
          className="font-display text-[clamp(40px,8vw,112px)] font-light leading-[0.98] tracking-[-0.04em]"
        />
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" trailingIcon={<ArrowUpRight />}>
            <Link {...explore()}>Explore hackathons</Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link to="/about">How WEST works</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
