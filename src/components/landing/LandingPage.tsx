import { useScroll } from "motion/react";
import { useRef } from "react";

import { FinalCta } from "./FinalCta";
import { GlobeHero } from "./GlobeHero";
import { GlobeLineArt } from "./GlobeLineArt";
import { LandingFooter } from "./LandingFooter";
import { LandingNav } from "./LandingNav";
import { ClosingSoonScene } from "./scenes/ClosingSoonScene";
import { FiltersScene } from "./scenes/FiltersScene";
import { LiveIndexScene } from "./scenes/LiveIndexScene";
import { MergeScene } from "./scenes/MergeScene";
import { RadarScene } from "./scenes/RadarScene";
import { SourcesScene } from "./scenes/SourcesScene";
import { useLenis } from "./use-lenis";

/** The landing is always Night, whatever theme the app uses. */
export function LandingPage() {
  useLenis();
  const actTwo = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: actTwo, offset: ["start end", "end end"] });

  return (
    <div className="dark min-h-screen overflow-x-clip bg-background text-foreground">
      <LandingNav />
      <GlobeHero />

      {/* Act 2: the capability showcase, over a faint globe that keeps turning. */}
      <div ref={actTwo} id="how" className="relative isolate bg-background">
        <GlobeLineArt progress={scrollYProgress} />
        <div className="relative z-10">
          <LiveIndexScene />
          <SourcesScene />
          <RadarScene />
          <FiltersScene />
          <ClosingSoonScene />
          <MergeScene />
          <FinalCta />
        </div>
      </div>
      <LandingFooter />
    </div>
  );
}
