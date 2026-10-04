import { Link, useRouterState } from "@tanstack/react-router";
import { Bookmark, Moon, PanelLeft, Search, Sun } from "lucide-react";

import { WestWordmark } from "@/components/brand/WestWordmark";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { useSaved } from "@/lib/saved-store";
import { useTheme } from "@/lib/theme";

import { useCommandPalette } from "./palette-context";

const TITLES: [prefix: string, title: string][] = [
  ["/explore", "Explore"],
  ["/saved", "Saved"],
  ["/recent", "Recently viewed"],
  ["/settings", "Settings"],
  ["/help", "Help & Support"],
  ["/about", "About"],
  ["/sources", "Sources & status"],
  ["/privacy", "Privacy"],
  ["/event/", "Hackathon"],
  ["/soon/", "Coming soon"],
];

function titleFor(pathname: string) {
  return TITLES.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? "WEST";
}

export function TopBar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { toggleSidebar, isMobile, state } = useSidebar();
  const { setOpen: openPalette } = useCommandPalette();
  const { resolved, toggle } = useTheme();
  const { savedIds } = useSaved();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl sm:px-8">
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleSidebar}
        aria-label={isMobile ? "Open menu" : "Toggle sidebar"}
        title={state === "expanded" && !isMobile ? "Collapse sidebar (⌘B)" : "Expand sidebar (⌘B)"}
        className="size-10"
      >
        <PanelLeft />
      </Button>

      <Link to="/" aria-label="WEST home" className="text-foreground md:hidden">
        <WestWordmark className="w-16" />
      </Link>
      <h1 className="hidden font-display text-[18px] font-normal tracking-[-0.02em] md:block">
        {titleFor(pathname)}
      </h1>

      <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2 md:flex-none">
        <button
          type="button"
          onClick={() => openPalette(true)}
          className="hidden h-10 min-w-[280px] max-w-[480px] flex-1 items-center gap-2 rounded-full border border-border bg-card px-4 text-[14px] text-muted-foreground transition-colors hover:border-signal/30 hover:text-foreground md:flex"
        >
          <Search className="size-4" />
          <span className="flex-1 text-left">Search hackathons…</span>
          <kbd className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-[11px]">
            ⌘K
          </kbd>
        </button>
        <Button
          variant="ghost"
          size="icon"
          className="size-10 md:hidden"
          aria-label="Search hackathons"
          onClick={() => openPalette(true)}
        >
          <Search />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-10"
          aria-label={resolved === "night" ? "Switch to Day theme" : "Switch to Night theme"}
          onClick={toggle}
        >
          {resolved === "night" ? <Sun /> : <Moon />}
        </Button>
        <Button asChild variant="ghost" className="h-10 gap-1.5 px-3">
          <Link to="/saved" aria-label={`Saved, ${savedIds.length} items`}>
            <Bookmark />
            <span className="font-mono text-[13px]">{savedIds.length}</span>
          </Link>
        </Button>
      </div>
    </header>
  );
}
