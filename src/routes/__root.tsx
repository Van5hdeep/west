import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";
import { AuthProvider } from "@/lib/auth-store";
import { SavedProvider } from "@/lib/saved-store";
import { GlobeProvider } from "@/components/globe/GlobeProvider";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { LocationProvider } from "@/lib/location-store";
import { PreferencesProvider } from "@/lib/preferences-store";
import { ThemeProvider, THEME_INIT_SCRIPT } from "@/lib/theme";
import { UserDataSync } from "@/lib/user-data/UserDataSync";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="font-mono text-[13px] text-muted-foreground">404</p>
        <h1 className="mt-3 font-display text-[clamp(28px,5vw,40px)] font-normal leading-tight tracking-[-0.03em] text-foreground">
          Page not found
        </h1>
        <p className="mt-3 text-[15px] text-muted-foreground">
          The page you're looking for doesn't exist or has moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link to="/explore">Explore hackathons</Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link to="/">Go home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-[clamp(24px,4vw,32px)] font-normal leading-tight tracking-[-0.03em] text-foreground">
          This page didn't load
        </h1>
        <p className="mt-3 text-[15px] text-muted-foreground">
          Something went wrong on our end. Try again, or head back home.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button
            size="lg"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
          >
            Try again
          </Button>
          <Button asChild size="lg" variant="secondary">
            <a href="/">Go home</a>
          </Button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "WEST — Web Event Scraping Tool" },
      {
        name: "description",
        content:
          "WEST keeps one index of every open hackathon, merged across platforms and ordered by when registration closes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Unbounded:wght@300;400;600&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap",
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <SavedProvider>
            <PreferencesProvider>
              <LocationProvider>
                {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
                <GlobeProvider>
                  <Outlet />
                </GlobeProvider>
                <SmoothScroll />
                <UserDataSync />
                <Toaster />
              </LocationProvider>
            </PreferencesProvider>
          </SavedProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
