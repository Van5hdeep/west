import { FinalCta } from "./FinalCta";
import { GlobeHero } from "./GlobeHero";
import { LandingFooter } from "./LandingFooter";
import { LandingNav } from "./LandingNav";
import { ClosingSoonScene } from "./scenes/ClosingSoonScene";
import { FiltersScene } from "./scenes/FiltersScene";
import { LiveIndexScene } from "./scenes/LiveIndexScene";
import { MergeScene } from "./scenes/MergeScene";
import { RadarScene } from "./scenes/RadarScene";
import { SourcesScene } from "./scenes/SourcesScene";

/** The landing is always Night, whatever theme the app uses. Its sky and Earth come from <GlobeProvider>. */
export function LandingPage() {
  return (
    <div className="dark isolate min-h-screen overflow-x-clip text-foreground">
      <LandingNav />
      <GlobeHero />

      {/* Act 2: the capability showcase, over the same star field as the hero. */}
      <div id="how" className="relative isolate">
        <LiveIndexScene />
        <SourcesScene />
        <RadarScene />
        <FiltersScene />
        <ClosingSoonScene />
        <MergeScene />
        <FinalCta />
      </div>
      <LandingFooter />
    </div>
  );
}
