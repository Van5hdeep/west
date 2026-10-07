import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu } from "lucide-react";
import { useEffect, useState } from "react";

import { WestWordmark } from "@/components/brand/WestWordmark";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/auth/UserAvatar";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth-store";
import { cn } from "@/lib/utils";

import { explore } from "./links";
import { TryWestLink } from "./TryWestLink";

const LINKS = [
  { label: "How it works", href: "#how" },
  { label: "Sources", href: "#sources" },
] as const;

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { status, user, profile, displayName } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-250 ease-out",
        scrolled ? "glass border-x-0 border-t-0 !bg-background/60" : "border-b border-transparent",
      )}
    >
      <a
        href="#how"
        className="sr-only z-[100] rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-8">
        <Link to="/" aria-label="WEST home" className="shrink-0 text-white">
          <WestWordmark className="w-24" />
        </Link>

        <nav aria-label="Landing" className="hidden items-center gap-1 md:flex">
          {LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="rounded-full px-4 py-2 text-[14px] font-medium text-white/75 transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/about"
            className="rounded-full px-4 py-2 text-[14px] font-medium text-white/75 transition-colors hover:text-white"
          >
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {status === "signed-in" && user && (
            <Link
              {...explore()}
              aria-label={`Open WEST as ${displayName}`}
              className="hidden rounded-full sm:inline-flex"
            >
              <UserAvatar
                src={
                  profile?.avatar_url ?? (user.user_metadata as { avatar_url?: string }).avatar_url
                }
                name={displayName}
              />
            </Link>
          )}
          <Button
            asChild
            size="lg"
            className="hidden sm:inline-flex"
            trailingIcon={<ArrowUpRight />}
          >
            <TryWestLink>Try WEST</TryWestLink>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10 hover:text-white md:hidden"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </Button>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="top" className="dark border-border bg-background text-foreground">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <nav aria-label="Landing menu" className="mt-8 grid gap-1">
            {LINKS.map((item) => (
              <SheetClose asChild key={item.label}>
                <a
                  href={item.href}
                  className="rounded-lg px-3 py-3 text-lg font-medium text-foreground hover:bg-accent"
                >
                  {item.label}
                </a>
              </SheetClose>
            ))}
            <SheetClose asChild>
              <Link
                to="/about"
                className="rounded-lg px-3 py-3 text-lg font-medium text-foreground hover:bg-accent"
              >
                About
              </Link>
            </SheetClose>
          </nav>
          <Button asChild size="lg" className="mt-6 w-full" trailingIcon={<ArrowUpRight />}>
            <TryWestLink>Try WEST</TryWestLink>
          </Button>
        </SheetContent>
      </Sheet>
    </header>
  );
}
