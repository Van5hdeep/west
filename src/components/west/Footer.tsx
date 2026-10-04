import { Link } from "@tanstack/react-router";

import { WestWordmark } from "./WestLogo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <WestWordmark compact />
            <span className="text-sm font-semibold">Web Event Scraping Tool</span>
          </div>
          <p className="mt-2 max-w-sm text-[13px] text-muted-foreground">
            Discover opportunities across the web. WEST continuously indexes hackathons, developer
            events, conferences, competitions and open-source programs.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-muted-foreground">
          <Link to="/about" className="transition-colors hover:text-foreground">
            About
          </Link>
          <Link to="/sources" className="transition-colors hover:text-foreground">
            Sources
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            GitHub
          </a>
          <Link to="/privacy" className="transition-colors hover:text-foreground">
            Privacy
          </Link>
          <a href="mailto:hello@west.dev" className="transition-colors hover:text-foreground">
            Feedback
          </a>
        </nav>
      </div>
      <div className="border-t border-border px-4 py-4 text-center text-[12px] text-muted-foreground sm:px-6">
        © 2026 WEST. A search engine for technology opportunities from configured public sources.
      </div>
    </footer>
  );
}
