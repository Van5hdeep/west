import { Link } from "@tanstack/react-router";

import { WestWordmark } from "@/components/brand/WestWordmark";

import { explore } from "./links";

const linkClass = "text-[14px] text-muted-foreground transition-colors hover:text-foreground";

export function LandingFooter() {
  return (
    <footer className="border-t border-white/10 px-4 py-10 sm:px-8">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div>
          <WestWordmark className="w-28 text-foreground" />
          <p className="mt-4 max-w-[34ch] text-[13px] text-muted-foreground">
            Every open hackathon, in one index, ordered by when it closes.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3">
          <Link {...explore()} className={linkClass}>
            Explore
          </Link>
          <Link to="/saved" className={linkClass}>
            Saved
          </Link>
          <Link to="/sources" className={linkClass}>
            Sources
          </Link>
          {/* /help is built in Phase 6; a plain anchor keeps this file type-safe until then. */}
          <a href="/help" className={linkClass}>
            Help
          </a>
          <Link to="/about" className={linkClass}>
            About
          </Link>
          <Link to="/privacy" className={linkClass}>
            Privacy
          </Link>
        </nav>
      </div>
      <div className="mx-auto mt-10 flex max-w-[1280px] flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-6 font-mono text-[12px] text-muted-foreground">
        <span>Data refreshed every 3 hours</span>
        <span>© 2026 WEST</span>
      </div>
    </footer>
  );
}
