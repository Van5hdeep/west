import { Outlet } from "@tanstack/react-router";
import { useEffect, useState, type CSSProperties } from "react";

import { SidebarInset, SidebarProvider, SidebarRail } from "@/components/ui/sidebar";

import { AppSidebar } from "./AppSidebar";
import { CommandPalette } from "./CommandPalette";
import { PaletteProvider } from "./palette-context";
import { TopBar } from "./TopBar";

const KEY = "west.sidebar";

/** Sidebar + top bar + palette around every app page. Expanded/collapsed state is remembered. */
export function AppShell() {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) === "collapsed") setOpen(false);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    try {
      localStorage.setItem(KEY, next ? "expanded" : "collapsed");
    } catch {
      /* storage unavailable */
    }
  };

  return (
    <PaletteProvider>
      <SidebarProvider
        open={open}
        onOpenChange={onOpenChange}
        className="west-app"
        style={{ "--sidebar-width": "264px", "--sidebar-width-icon": "72px" } as CSSProperties}
      >
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <AppSidebar />
        <SidebarRail />
        <SidebarInset className="min-w-0 bg-background">
          <TopBar />
          <main
            id="main"
            tabIndex={-1}
            className="mx-auto outline-none w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-8 sm:py-8"
          >
            <Outlet />
          </main>
        </SidebarInset>
        <CommandPalette />
      </SidebarProvider>
    </PaletteProvider>
  );
}
