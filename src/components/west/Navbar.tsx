import { Link } from "@tanstack/react-router";
import { Bell, Bookmark, Menu, Moon, Sun, X } from "lucide-react";
import { useState } from "react";

import { useSaved } from "@/lib/saved-store";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { WestWordmark } from "./WestLogo";
import { DeadlineAlerts } from "./DeadlineAlerts";

const NAV = [
  { label: "Discover", to: "/discover" as const, search: undefined },
  { label: "Hackathons", to: "/search" as const, search: { category: "Hackathons" } },
  { label: "Tech Events", to: "/search" as const, search: { category: "Tech Events" } },
  { label: "Conferences", to: "/search" as const, search: { category: "Conferences" } },
  { label: "Open Source", to: "/search" as const, search: { category: "Open Source Programs" } },
  { label: "Competitions", to: "/search" as const, search: { category: "Coding Competitions" } },
];

const iconBtn =
  "inline-flex size-9 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-all duration-150 hover:border-border hover:bg-accent hover:text-foreground";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const { resolved, toggle } = useTheme();
  const { savedIds } = useSaved();

  return (
    <header className="cyber-nav sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="-ml-2 shrink-0 sm:-ml-3">
          <WestWordmark />
        </Link>

        <nav className="mx-auto hidden items-center gap-0.5 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              search={item.search as never}
              className="rounded-lg px-3 py-2 text-[13.5px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              activeOptions={{ exact: item.to === "/discover", includeSearch: false }}
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <Link
            to="/saved"
            className="relative hidden h-9 items-center gap-1.5 rounded-lg px-3 text-[13.5px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:inline-flex"
          >
            <Bookmark className="size-4" />
            Saved
            {savedIds.length > 0 && (
              <span className="ml-0.5 rounded-full bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                {savedIds.length}
              </span>
            )}
          </Link>

          <div className="relative">
            <button
              type="button"
              aria-label="Deadline alerts"
              onClick={() => setAlertsOpen((v) => !v)}
              className={cn(iconBtn, alertsOpen && "border-border bg-accent text-foreground")}
            >
              <span className="relative">
                <Bell className="size-4" />
                <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-urgent" />
              </span>
            </button>
            {alertsOpen && (
              <div className="absolute right-0 top-11 z-50 w-72">
                <DeadlineAlerts onClose={() => setAlertsOpen(false)} />
              </div>
            )}
          </div>

          <span
            aria-label="User profile"
            className="ml-1 inline-flex size-8 items-center justify-center rounded-full border border-border bg-secondary text-[11px] font-semibold"
          >
            VM
          </span>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation"
            className={iconBtn}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background px-4 pb-4 pt-3">
          <nav className="grid gap-1">
            {[
              ...NAV,
              { label: "Saved", to: "/saved" as const, search: undefined },
              { label: "Sources", to: "/sources" as const, search: undefined },
            ].map((item) => (
              <Link
                key={item.label}
                to={item.to}
                search={item.search as never}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <span className="text-sm text-muted-foreground">Appearance</span>
            <button
              type="button"
              onClick={toggle}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              {resolved === "night" ? <Sun className="size-4" /> : <Moon className="size-4" />}
              {resolved === "night" ? "Light mode" : "Dark mode"}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
