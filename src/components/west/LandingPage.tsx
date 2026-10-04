import { Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUpRight,
  Bookmark,
  Check,
  MapPin,
  Radio,
  Search,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { WestWordmark } from "./WestLogo";

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.24,
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`landing-reveal ${visible ? "is-visible" : ""} ${className}`}>
      {children}
    </div>
  );
}

function SourcePulse() {
  return (
    <div className="landing-source-pulse" aria-hidden="true">
      <div className="landing-pulse-core" />
      <span className="landing-pulse-node node-one" />
      <span className="landing-pulse-node node-two" />
      <span className="landing-pulse-node node-three" />
      <span className="landing-pulse-link link-one" />
      <span className="landing-pulse-link link-two" />
      <span className="landing-pulse-link link-three" />
      <span className="landing-pulse-label label-one">public sources</span>
      <span className="landing-pulse-label label-two">open calls</span>
      <span className="landing-pulse-label label-three">your shortlist</span>
    </div>
  );
}

const chapters = [
  {
    index: "01",
    eyebrow: "The signal",
    title: "The web is loud. Your next move should not be.",
    body: "WEST keeps the useful part: open hackathons, developer events, competitions and programs worth a closer look.",
    note: "A calmer starting point for ambitious builders.",
  },
  {
    index: "02",
    eyebrow: "The filter",
    title: "Open registrations, not a graveyard of old tabs.",
    body: "Every listing is checked against the current crawl. You can sort by deadline, format and interest without losing the bigger picture.",
    note: "Use location only when you want nearby opportunities.",
  },
  {
    index: "03",
    eyebrow: "The shortlist",
    title: "Keep the opportunities that deserve a second look.",
    body: "Bookmark a listing as you browse. Your Saved view stays focused, so deadlines do not disappear into a sea of browser tabs.",
    note: "No account required to start exploring.",
  },
];

export function LandingPage() {
  return (
    <div className="landing-page overflow-x-clip">
      <header className="landing-nav">
        <Link to="/" aria-label="WEST home" className="-ml-1 shrink-0">
          <WestWordmark compact />
        </Link>
        <nav
          className="hidden items-center gap-6 text-sm text-muted-foreground md:flex"
          aria-label="Landing"
        >
          <a href="#how-it-works" className="transition-colors hover:text-foreground">
            How it works
          </a>
          <a href="#why-west" className="transition-colors hover:text-foreground">
            Why WEST
          </a>
        </nav>
        <Link
          to="/discover"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background transition-transform hover:-translate-y-0.5"
        >
          Explore now <ArrowUpRight className="size-4" />
        </Link>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-grid" aria-hidden="true" />
          <div className="landing-hero-glow glow-one" aria-hidden="true" />
          <div className="landing-hero-glow glow-two" aria-hidden="true" />
          <div className="landing-hero-content">
            <Reveal className="landing-hero-kicker">
              <span className="landing-live-dot" /> Live opportunity index
            </Reveal>
            <Reveal className="landing-hero-title-wrap">
              <h1 className="landing-hero-title">
                Spend less time <span>finding.</span>
                <br />
                More time building.
              </h1>
            </Reveal>
            <Reveal className="landing-hero-copy">
              WEST makes the search for your next hackathon, competition or developer event feel
              deliberate instead of endless.
            </Reveal>
            <Reveal className="landing-hero-actions">
              <Link to="/discover" className="landing-primary-action">
                Find opportunities <ArrowUpRight className="size-4" />
              </Link>
              <a href="#how-it-works" className="landing-text-action">
                See how WEST works <ArrowDown className="size-4" />
              </a>
            </Reveal>
          </div>
          <div className="landing-hero-visual" aria-hidden="true">
            <div className="landing-orbit orbit-large" />
            <div className="landing-orbit orbit-small" />
            <div className="landing-card-float card-a">
              <span className="landing-card-dot" /> Registration open
              <strong>Build something real.</strong>
            </div>
            <div className="landing-card-float card-b">
              <Bookmark className="size-4" /> Saved for later
              <strong>Deadlines, held close.</strong>
            </div>
            <SourcePulse />
          </div>
          <a href="#how-it-works" className="landing-scroll-cue" aria-label="Scroll to learn more">
            <span /> Scroll to enter
          </a>
        </section>

        <section id="how-it-works" className="landing-intro-section">
          <Reveal className="landing-intro-grid">
            <p className="landing-section-number">01—03</p>
            <h2>
              One place to start.
              <br />A better way to choose.
            </h2>
            <p>
              WEST is designed around the moment before you commit: compare the call, check the
              deadline, save it—or keep moving.
            </p>
          </Reveal>
        </section>

        <section id="why-west" className="landing-chapters">
          {chapters.map((chapter, index) => (
            <section key={chapter.index} className="landing-chapter">
              <div className={`landing-chapter-visual visual-${index + 1}`} aria-hidden="true">
                <span className="landing-chapter-index">{chapter.index}</span>
                {index === 0 && <SourcePulse />}
                {index === 1 && (
                  <div className="landing-filter-demo">
                    <div>
                      <Radio className="size-4" /> Freshly checked
                    </div>
                    <div>
                      <MapPin className="size-4" /> Near you, on request
                    </div>
                    <div>
                      <Check className="size-4" /> Registration open
                    </div>
                  </div>
                )}
                {index === 2 && (
                  <div className="landing-saved-demo">
                    <Bookmark className="size-5 fill-current" />
                    <span>Saved</span>
                    <strong>Keep momentum.</strong>
                  </div>
                )}
              </div>
              <Reveal className="landing-chapter-copy">
                <p className="landing-chapter-eyebrow">{chapter.eyebrow}</p>
                <h2>{chapter.title}</h2>
                <p>{chapter.body}</p>
                <span className="landing-chapter-note">{chapter.note}</span>
              </Reveal>
            </section>
          ))}
        </section>

        <section className="landing-closing">
          <Reveal>
            <p className="landing-closing-kicker">
              <Sparkles className="size-4" /> The next tab can matter.
            </p>
            <h2>Make it a good one.</h2>
            <p>Start with the calls that are open now. No sign-up, no noise.</p>
            <Link to="/discover" className="landing-primary-action">
              Enter the opportunity index <Search className="size-4" />
            </Link>
          </Reveal>
        </section>
      </main>

      <footer className="landing-footer">
        <WestWordmark compact />
        <span>© 2026 WEST</span>
        <span>Built for people who build.</span>
      </footer>
    </div>
  );
}
