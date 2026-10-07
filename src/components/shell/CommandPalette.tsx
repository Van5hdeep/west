import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Command as CommandPrimitive } from "cmdk";
import {
  Bookmark,
  Eraser,
  FileText,
  Filter,
  LogIn,
  LogOut,
  Moon,
  Search,
  Settings,
  Sun,
  UserPlus,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Opportunity } from "@/data/opportunities";
import { searchOpportunities } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";
import { closingDate, HACKATHON_THEMES } from "@/lib/event-facets";
import { deadlineStatus, filterOpportunities } from "@/lib/opportunities";
import { useTheme } from "@/lib/theme";

import { PAGES } from "./nav-config";
import { useCommandPalette } from "./palette-context";

const QUICK_FILTERS: { label: string; search: Record<string, string> }[] = [
  { label: "In India", search: { region: "India" } },
  { label: "Outside India", search: { region: "Outside India" } },
  { label: "Free to enter", search: { fee: "Free" } },
  { label: "Online", search: { region: "Online" } },
  { label: "Closing this week", search: { registration: "Closing Soon" } },
  ...HACKATHON_THEMES.map((theme) => ({ label: theme, search: { themes: theme } })),
];

/** Name counts triple, organizer double, place and themes once. */
export function scoreEvent(event: Opportunity, tokens: string[]): number {
  if (tokens.length === 0) return 0;
  const fields: [string, number][] = [
    [event.name.toLowerCase(), 3],
    [event.organizer.toLowerCase(), 2],
    [`${event.location} ${event.city} ${event.country ?? ""}`.toLowerCase(), 1],
    [(event.themes ?? []).join(" ").toLowerCase(), 1],
  ];
  let total = 0;
  for (const token of tokens) {
    let best = 0;
    for (const [text, weight] of fields) if (text.includes(token)) best = Math.max(best, weight);
    if (best === 0) return 0; // every word must match somewhere
    total += best;
  }
  return total;
}

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
}

export function CommandPalette() {
  const { open, setOpen, toggle } = useCommandPalette();
  const navigate = useNavigate();
  const { resolved, toggle: toggleTheme } = useTheme();
  const auth = useAuth();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggle();
      } else if (event.key === "/" && !isTyping(event.target) && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, setOpen]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const events = useQuery({
    queryKey: ["opportunities", "all"],
    queryFn: () => searchOpportunities({ perPage: 2000 }),
    staleTime: 5 * 60_000,
    enabled: open,
  });

  const needle = query.trim().toLowerCase();
  const tokens = needle.split(/\s+/).filter(Boolean);

  const hackathons = useMemo(() => {
    const open = filterOpportunities({}, events.data?.results ?? []);
    if (tokens.length === 0) return open.slice(0, 8);
    return open
      .map((event) => ({ event, score: scoreEvent(event, tokens) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((entry) => entry.event);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events.data, needle]);

  const matches = (label: string) => tokens.every((token) => label.toLowerCase().includes(token));
  const filters = QUICK_FILTERS.filter((item) => matches(item.label));
  const pages = PAGES.filter((page) => matches(page.label));
  const accountActions =
    auth.status === "guest"
      ? [
          {
            id: "signin",
            label: "Sign in",
            icon: LogIn,
            run: () => void navigate({ to: "/login" }),
          },
          {
            id: "signup",
            label: "Create account",
            icon: UserPlus,
            run: () => void navigate({ to: "/signup" }),
          },
        ]
      : auth.status === "signed-in"
        ? [
            {
              id: "account",
              label: "Account settings",
              icon: Settings,
              run: () => void navigate({ to: "/settings", search: { tab: "account" } }),
            },
            {
              id: "signout",
              label: "Sign out",
              icon: LogOut,
              run: () => void auth.signOut().then(() => toast("Signed out")),
            },
          ]
        : [];
  const actions = [
    ...accountActions,
    {
      id: "theme",
      label: resolved === "night" ? "Switch to Day theme" : "Switch to Night theme",
      icon: resolved === "night" ? Sun : Moon,
      run: toggleTheme,
    },
    {
      id: "clear",
      label: "Clear all filters",
      icon: Eraser,
      run: () => void navigate({ to: "/explore", search: {} }),
    },
    {
      id: "saved",
      label: "Open saved",
      icon: Bookmark,
      run: () => void navigate({ to: "/saved" }),
    },
  ].filter((action) => matches(action.label));

  const close = () => setOpen(false);
  const run = (fn: () => void) => () => {
    close();
    fn();
  };

  const nothing =
    hackathons.length + filters.length + pages.length + actions.length === 0 && needle.length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="top-[12%] max-w-[640px] translate-y-0 overflow-hidden rounded-2xl border-border p-0 shadow-lift data-[state=open]:slide-in-from-top-4 max-sm:top-0 max-sm:max-w-none max-sm:rounded-t-none">
        <DialogTitle className="sr-only">Search WEST</DialogTitle>
        <DialogDescription className="sr-only">
          Find hackathons, filters, pages and actions.
        </DialogDescription>
        <Command shouldFilter={false} loop className="bg-card">
          <div className="flex h-[52px] items-center gap-3 border-b pl-4 pr-12">
            <Search className="size-5 shrink-0 text-muted-foreground" />
            <CommandPrimitive.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Search hackathons, filters and pages…"
              className="h-full flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground"
            />
            <kbd className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
              Esc
            </kbd>
          </div>
          <CommandList className="max-h-[min(420px,60vh)] p-2">
            {nothing && (
              <CommandEmpty className="py-10 text-center text-[14px] text-muted-foreground">
                No matches for “{query.trim()}”. Try a city, organizer or theme.
              </CommandEmpty>
            )}

            {hackathons.length > 0 && (
              <PaletteGroup heading="Hackathons">
                {hackathons.map((event) => (
                  <CommandItem
                    key={event.id}
                    value={`event-${event.id}`}
                    onSelect={run(
                      () => void navigate({ to: "/event/$eventId", params: { eventId: event.id } }),
                    )}
                    className="flex-col items-start gap-0.5 rounded-lg px-3 py-2"
                  >
                    <span className="text-[14px] font-medium">{event.name}</span>
                    <span className="font-mono text-[12px] text-muted-foreground">
                      {event.organizer} · {deadlineStatus(closingDate(event)).label}
                    </span>
                  </CommandItem>
                ))}
              </PaletteGroup>
            )}

            {filters.length > 0 && (
              <PaletteGroup heading="Quick filters">
                {filters.map((item) => (
                  <CommandItem
                    key={item.label}
                    value={`filter-${item.label}`}
                    onSelect={run(() => void navigate({ to: "/explore", search: item.search }))}
                    className="gap-3 rounded-lg px-3 py-2 text-[14px]"
                  >
                    <Filter className="size-4 text-muted-foreground" />
                    {item.label}
                  </CommandItem>
                ))}
              </PaletteGroup>
            )}

            {pages.length > 0 && (
              <PaletteGroup heading="Pages">
                {pages.map((page) => (
                  <CommandItem
                    key={page.label}
                    value={`page-${page.label}`}
                    onSelect={run(() =>
                      page.soon
                        ? void navigate({ to: "/soon/$feature", params: { feature: page.soon } })
                        : void navigate({ to: page.to as "/saved" }),
                    )}
                    className="gap-3 rounded-lg px-3 py-2 text-[14px]"
                  >
                    <FileText className="size-4 text-muted-foreground" />
                    {page.label}
                    {page.soon && (
                      <span className="ml-auto text-[11px] font-medium text-foreground">Soon</span>
                    )}
                  </CommandItem>
                ))}
              </PaletteGroup>
            )}

            {actions.length > 0 && (
              <PaletteGroup heading="Actions">
                {actions.map((action) => (
                  <CommandItem
                    key={action.id}
                    value={`action-${action.id}`}
                    onSelect={run(action.run)}
                    className="gap-3 rounded-lg px-3 py-2 text-[14px]"
                  >
                    <action.icon className="size-4 text-muted-foreground" />
                    {action.label}
                  </CommandItem>
                ))}
              </PaletteGroup>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

function PaletteGroup({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <CommandGroup
      heading={heading}
      className="[&_[cmdk-group-heading]]:text-eyebrow [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-muted-foreground"
    >
      {children}
    </CommandGroup>
  );
}
