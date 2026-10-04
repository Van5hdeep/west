import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import { GlobeHero } from "./GlobeHero";
import { LandingNav } from "./LandingNav";
import { useLenis } from "./use-lenis";

/** The landing is always Night, whatever theme the app uses. */
export function LandingPage() {
  useLenis();

  return (
    <div className="dark min-h-screen overflow-x-clip bg-background text-foreground">
      <LandingNav />
      <GlobeHero />

      {/* Phase 3 replaces this with the capability showcase. */}
      <section id="how" className="grid place-items-center px-4 py-32 text-center">
        <div className="max-w-xl">
          <h2 className="text-display">Every open hackathon, closing soonest first.</h2>
          <p className="mt-4 text-muted-foreground">
            WEST keeps one index of open hackathons from across the web.
          </p>
          <Button asChild size="lg" className="mt-8" trailingIcon={<ArrowUpRight />}>
            <Link to="/search" search={{ category: "Hackathons" }}>
              Explore hackathons
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
