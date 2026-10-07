export const CATEGORIES = [
  "Hackathons",
  "Tech Events",
  "Conferences",
  "Coding Competitions",
  "Open Source Programs",
  "Workshops",
  "Meetups",
  "Challenges",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_ICONS: Record<Category, string> = {
  Hackathons: "flame",
  "Tech Events": "calendar",
  Conferences: "mic",
  "Coding Competitions": "code",
  "Open Source Programs": "globe",
  Workshops: "wrench",
  Meetups: "users",
  Challenges: "trophy",
};

export type Mode = "Online" | "Offline" | "Hybrid" | "Unspecified";

export type Opportunity = {
  id: string;
  name: string;
  organizer: string;
  organizerInitials: string;
  description: string;
  about: string;
  category: Category;
  eventType: string;
  technologies: string[];
  mode: Mode;
  location: string;
  city: string;
  /** Country name when known ("India", "United States"). */
  country?: string | undefined;
  /**
   * Venue coordinates geocoded by the crawler. `null` means it tried and found nothing;
   * missing means it has not tried yet (or the event is online).
   */
  geo?: { latitude: number; longitude: number } | null | undefined;
  /** Whether registration costs money; older rows may lack it. */
  fee?: "Free" | "Paid" | "Unknown" | undefined;
  /** Hackathon themes used by the "Hackathon type" filter. */
  themes?: string[] | undefined;
  registrationDeadline?: string | undefined;
  startDate?: string | undefined;
  endDate?: string | undefined;
  eligibility: string[];
  prize?: string;
  benefits: string[];
  source: string;
  /** Registry id of the crawl source; older persisted rows may lack it. */
  sourceId?: string | undefined;
  sourceUrl: string;
  /** The event's own cover or logo as published by the source (https). Shape varies. */
  image?: string | undefined;
  sourceLogo?: string | undefined;
  verifiedSource: boolean;
  saves: number;
  match: number;
  trending?: boolean;
  indexedMinutesAgo: number;
  timeline: { label: string; date: string }[];
  sources: { name: string; url: string; logoUrl?: string; official?: boolean }[];
  links: { label: string; url: string }[];
};

export const SUGGESTION_CHIPS = [
  "AI",
  "Open Source",
  "Web Development",
  "Cloud",
  "Cybersecurity",
  "Blockchain",
  "Robotics",
  "Mobile",
  "Data Science",
];

export const EXAMPLE_QUERIES = [
  "AI hackathons in India",
  "Open source programs for students",
  "Developer events in Bengaluru",
  "Online hackathons this month",
];

export const FILTER_OPTIONS = {
  eventType: [
    "Hackathon",
    "Conference",
    "Competition",
    "Workshop",
    "Open Source Program",
    "Meetup",
    "Tech Event",
    "Challenge",
  ],
  technology: [
    "AI",
    "Machine Learning",
    "Web Development",
    "Blockchain",
    "Cloud",
    "Cybersecurity",
    "Open Source",
    "Data Science",
    "Robotics",
    "Mobile",
  ],
  eligibility: ["Students", "Professionals", "Everyone"],
  registration: ["Open", "Closing Soon", "Upcoming", "Closed"],
  mode: ["Online", "Offline", "Hybrid"],
  date: ["This week", "This month", "Next 3 months", "Any time"],
  rewards: ["Any", "Has prize pool", "Stipend / paid", "Swag & certificates"],
};

/** "Closing Soon" orders by registration deadline (else end date), soonest first. */
export const SORT_OPTIONS = ["Closing Soon", "Newest", "Biggest Prize"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];
