import { Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { SidebarInset, SidebarProvider, SidebarRail } from "@/components/ui/sidebar";
import { useAuth } from "@/lib/auth-store";

import { AppSidebar } from "./AppSidebar";
import { CommandPalette } from "./CommandPalette";
import { PaletteProvider } from "./palette-context";
import { TopBar } from "./TopBar";
import { useDeadlineReminders } from "./use-deadline-reminders";

const KEY = "west.sidebar";

/** Pages anyone can read without an account (people check these before signing up). */
const PUBLIC_PATHS = ["/privacy", "/about", "/help"];

const isPublic = (pathname: string) =>
  PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

/**
 * Everything in the app sits behind sign-in. Signed-out visitors are sent to the login screen
 * (and back to the page they asked for afterwards); signing out sends you to the landing page.
 * If accounts are not configured on this copy of WEST there is nothing to sign in to, so the app
 * stays open.
 */
function useAuthGate(): "open" | "checking" | "redirecting" {
  const { status } = useAuth();
  const { pathname, href } = useRouterState({ select: (s) => s.location });
  const navigate = useNavigate();
  const previous = useRef(status);
  const locked = status === "guest" && !isPublic(pathname);

  const sent = useRef(false);

  useEffect(() => {
    const wasSignedIn = previous.current === "signed-in";
    previous.current = status;
    if (!locked) {
      sent.current = false;
      return;
    }
    // One redirect per lock: the shell lingers for a moment while the router leaves it, and
    // by then `href` is already the login URL.
    if (sent.current) return;
    sent.current = true;
    if (wasSignedIn) void navigate({ to: "/", replace: true });
    else void navigate({ to: "/login", search: { redirect: href }, replace: true });
  }, [status, locked, href, navigate]);

  if (isPublic(pathname)) return "open";
  if (status === "loading") return "checking";
  return locked ? "redirecting" : "open";
}

/** Sidebar + top bar + palette around every app page. Expanded/collapsed state is remembered. */
export function AppShell() {
  const [open, setOpen] = useState(true);
  const gate = useAuthGate();
  useDeadlineReminders();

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

  // Nothing of the app (not even the sidebar) is shown until the visitor is known to be signed in.
  if (gate !== "open") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[100svh] items-center justify-center bg-background text-muted-foreground"
      >
        <LoaderCircle className="size-6 animate-spin" aria-hidden="true" />
        <span className="sr-only">
          {gate === "checking" ? "Checking your session" : "Taking you to sign in"}
        </span>
      </div>
    );
  }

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
