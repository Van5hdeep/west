import {
  Bookmark,
  CalendarClock,
  CircleHelp,
  Code2,
  Compass,
  Flame,
  Globe2,
  History,
  IndianRupee,
  Info,
  Layers,
  LayoutGrid,
  MapPin,
  Mic,
  Presentation,
  Radio,
  Settings,
  Sparkles,
  Star,
  Timer,
  Users,
  type LucideIcon,
} from "lucide-react";

import { HACKATHON_THEMES } from "@/lib/event-facets";

/** Where a sidebar item points. `search` values are compared as comma lists against the live URL. */
export type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  to:
    | "/explore"
    | "/saved"
    | "/recent"
    | "/sources"
    | "/settings"
    | "/help"
    | "/about"
    | "/soon/$feature";
  search?: Record<string, string>;
  hash?: string;
  /** Feature slug for the coming-soon screen; the item shows a "Soon" badge. */
  soon?: string;
  badge?: "saved" | "starred";
};

export type NavGroup = {
  id: string;
  label: string;
  items: NavItem[];
};

export const THEME_ITEMS: NavItem[] = HACKATHON_THEMES.map((theme) => ({
  id: `theme-${theme}`,
  label: theme,
  icon: Sparkles,
  to: "/explore",
  search: { themes: theme },
}));

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "discover",
    label: "Discover",
    items: [
      { id: "explore", label: "Explore", icon: Compass, to: "/explore" },
      {
        id: "closing",
        label: "Closing soon",
        icon: Timer,
        to: "/explore",
        search: { sort: "Closing Soon" },
      },
      { id: "trending", label: "Trending", icon: Flame, to: "/explore", hash: "trending" },
    ],
  },
  {
    id: "browse",
    label: "Browse hackathons",
    items: [
      { id: "all", label: "All hackathons", icon: LayoutGrid, to: "/explore", hash: "all" },
      { id: "india", label: "In India", icon: MapPin, to: "/explore", search: { region: "India" } },
      {
        id: "worldwide",
        label: "Worldwide",
        icon: Globe2,
        to: "/explore",
        search: { region: "Outside India" },
      },
      { id: "online", label: "Online", icon: Radio, to: "/explore", search: { region: "Online" } },
      {
        id: "free",
        label: "Free to enter",
        icon: IndianRupee,
        to: "/explore",
        search: { fee: "Free" },
      },
      // The "Themes" collapsible is rendered from THEME_ITEMS right after these.
    ],
  },
  {
    id: "events",
    label: "Events",
    items: [
      {
        id: "conferences",
        label: "Conferences",
        icon: Mic,
        to: "/soon/$feature",
        soon: "conferences",
      },
      { id: "meetups", label: "Meetups", icon: Users, to: "/soon/$feature", soon: "meetups" },
      {
        id: "workshops",
        label: "Workshops",
        icon: Presentation,
        to: "/soon/$feature",
        soon: "workshops",
      },
      {
        id: "contests",
        label: "Coding contests",
        icon: Code2,
        to: "/soon/$feature",
        soon: "contests",
      },
    ],
  },
  {
    id: "library",
    label: "Library",
    items: [
      { id: "saved", label: "Saved", icon: Bookmark, to: "/saved", badge: "saved" },
      {
        id: "starred",
        label: "Starred",
        icon: Star,
        to: "/saved",
        search: { show: "starred" },
        badge: "starred",
      },
      { id: "recent", label: "Recently viewed", icon: History, to: "/recent" },
    ],
  },
  {
    id: "west",
    label: "WEST",
    items: [
      { id: "sources", label: "Sources & status", icon: Layers, to: "/sources" },
      { id: "settings", label: "Settings", icon: Settings, to: "/settings" },
      { id: "help", label: "Help & Support", icon: CircleHelp, to: "/help" },
      { id: "about", label: "About", icon: Info, to: "/about" },
    ],
  },
];

/** Names shown on coming-soon screens and in the palette. */
export const SOON_FEATURES: Record<string, { title: string; icon: LucideIcon }> = {
  notifications: { title: "Notifications", icon: CalendarClock },
  community: { title: "Community", icon: Users },
  conferences: { title: "Conferences", icon: Mic },
  meetups: { title: "Meetups", icon: Users },
  workshops: { title: "Workshops", icon: Presentation },
  contests: { title: "Coding contests", icon: Code2 },
  "submit-event": { title: "Submitting an event", icon: Sparkles },
  "report-event": { title: "Reporting a missing hackathon", icon: Sparkles },
  support: { title: "Contact support", icon: CircleHelp },
};

/** Flat list of every page, for the palette. */
export const PAGES: { label: string; to: NavItem["to"]; soon?: string }[] = NAV_GROUPS.flatMap(
  (group) =>
    group.items
      .filter((item) => !item.search && !item.hash)
      .map(({ label, to, soon }) => ({ label, to, ...(soon ? { soon } : {}) })),
);

function toList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (value === undefined || value === null) return [];
  return String(value)
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * An item is active when the page matches and every param it sets is contained in the URL's
 * params. Items without params ("Explore") are active only when no narrowing params are set.
 */
export function isNavItemActive(
  item: NavItem,
  location: { pathname: string; search: Record<string, unknown>; hash: string },
): boolean {
  if (item.to === "/soon/$feature") return location.pathname === `/soon/${item.soon}`;
  if (location.pathname !== item.to) return false;
  if (item.to === "/saved") {
    // "Saved" and "Starred" are the same page; the `show` param says which one is lit.
    return (item.search?.["show"] === "starred") === (location.search["show"] === "starred");
  }
  if (item.to !== "/explore") return true;

  const hash = location.hash.replace(/^#/, "");
  if (item.hash) return hash === item.hash;
  const params = Object.entries(item.search ?? {});
  if (params.length === 0) {
    const narrowing = Object.keys(location.search).filter((key) => key !== "view" && key !== "q");
    return narrowing.length === 0 && !hash;
  }
  return params.every(([key, wanted]) => {
    const have = toList(location.search[key]);
    return toList(wanted).every((value) => have.includes(value));
  });
}
