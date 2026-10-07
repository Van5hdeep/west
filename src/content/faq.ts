/**
 * Help centre content. Every answer describes what WEST actually does today; when the code
 * changes, change the answer. Links use `[label](/path)` and are rendered by the Help page.
 */
export type FaqTopic = "getting-started" | "filters" | "saved" | "data" | "community";

export type FaqEntry = {
  id: string;
  topic: FaqTopic;
  question: string;
  answer: string;
  /** Extra words that should find this entry in search. */
  keywords?: string[];
};

export const FAQ_TOPICS: { id: FaqTopic; title: string; description: string; soon?: boolean }[] = [
  {
    id: "getting-started",
    title: "Getting started",
    description: "What WEST is, what it lists and how to find a hackathon fast.",
  },
  {
    id: "filters",
    title: "Filters & sorting",
    description: "Location, fee, theme, and how every list is ordered.",
  },
  {
    id: "saved",
    title: "Saved & reminders",
    description: "Keep a shortlist, export it, and get reminded before it closes.",
  },
  {
    id: "data",
    title: "Data & sources",
    description: "Where listings come from, how often they update and what we store.",
  },
  {
    id: "community",
    title: "Community",
    description: "Submissions, team finding and accounts.",
    soon: true,
  },
];

export const FAQ: FaqEntry[] = [
  {
    id: "what-is-west",
    topic: "getting-started",
    question: "What does WEST list?",
    answer:
      "WEST is an index of open hackathons. It collects them from hackathon platforms and from company event pages and news, merges duplicates, and shows them in one list ordered by when registration closes. Conferences, meetups and workshops are not indexed yet.",
    keywords: ["index", "what", "events", "conferences"],
  },
  {
    id: "find-fast",
    topic: "getting-started",
    question: "How do I find a hackathon quickly?",
    answer:
      "Press Ctrl+K (or ⌘K, or just /) anywhere in the app to search by name, organizer, city or theme. The sidebar also has ready-made views such as In India, Online and Free to enter, and every view has a link you can share.",
    keywords: ["search", "shortcut", "palette", "keyboard"],
  },
  {
    id: "shortcuts",
    topic: "getting-started",
    question: "Which keyboard shortcuts are there?",
    answer:
      "Ctrl+K or ⌘K opens search from any page. / also opens it when you are not typing in a field. Ctrl+B or ⌘B collapses and expands the sidebar. Esc closes any dialog. On the trending banner, the left and right arrow keys change slide.",
    keywords: ["keys", "hotkeys", "ctrl", "command"],
  },
  {
    id: "trending",
    topic: "getting-started",
    question: "How is “Trending” chosen?",
    answer:
      "WEST has no view or like counts, so trending is a score from what it knows: events closing within 21 days score higher (and again within 7), bigger prizes score higher, hackathons run by a company WEST watches get a bonus, and so do those listed on more than one platform. The top eight, with ties going to the soonest deadline, make the banner.",
    keywords: ["banner", "popular", "score", "ranking"],
  },
  {
    id: "sorting",
    topic: "filters",
    question: "How are hackathons ordered?",
    answer:
      "By default, soonest closing first. An event closes on its registration deadline; if there is none, on its end date, then its start date. Events with no date at all go last. You can also sort by Newest (most recently found) or Biggest prize (a rough comparison across dollars, rupees, euros and pounds).",
    keywords: ["sort", "order", "closing", "deadline"],
  },
  {
    id: "regions",
    topic: "filters",
    question: "How are India, Worldwide and Online decided?",
    answer:
      "India means the venue is in India: WEST reads the country if the source gives one, and otherwise recognizes Indian cities and states in the location text. Worldwide (“Outside India”) means a known country that is not India. Online includes online and hybrid events. An event can match more than one: an online event with an Indian location counts as both India and Online.",
    keywords: ["location", "country", "city", "worldwide", "online", "hybrid"],
  },
  {
    id: "fee",
    topic: "filters",
    question: "What do “Free” and “Paid” mean, and how is it detected?",
    answer:
      "Some platforms state the fee directly. Otherwise WEST reads the event text: a stated amount means Paid, phrases like “free to participate” or “no registration fee” mean Free, and a mention of a fee without a waiver means Paid. If nothing is stated the fee is left unknown, so those events do not appear under either filter. Always confirm on the official page.",
    keywords: ["cost", "price", "entry", "registration fee", "money"],
  },
  {
    id: "themes",
    topic: "filters",
    question: "What are the hackathon themes?",
    answer:
      "Themes such as AI / ML, Web3 / Blockchain, Web & App and Fintech are assigned by matching keywords in the title and description. An event can have several. If nothing matches it is labelled Open Innovation. Pick one in the Filters panel or from Browse → Themes in the sidebar.",
    keywords: ["type", "category", "ai", "web3", "fintech", "cybersecurity"],
  },
  {
    id: "url-filters",
    topic: "filters",
    question: "Can I share a filtered view?",
    answer:
      "Yes. Every filter, sort and layout choice on [Explore](/explore) is in the address, so copying the link reproduces the view for anyone. Old /search and /discover links still work and land on Explore.",
    keywords: ["link", "url", "share", "bookmark"],
  },
  {
    id: "save",
    topic: "saved",
    question: "How do I save a hackathon?",
    answer:
      "Press the bookmark on any card or event page. Saved hackathons appear on [Saved](/saved), grouped by when they close. They are stored in this browser only, so they are not on your other devices.",
    keywords: ["bookmark", "shortlist", "favourite", "favorite"],
  },
  {
    id: "calendar",
    topic: "saved",
    question: "How do I add a hackathon to my calendar?",
    answer:
      "Use the calendar button on a card or event page, or “Add all to calendar” on Saved. WEST downloads an .ics file that Google Calendar, Apple Calendar and Outlook can import. It adds an all-day entry for the registration deadline, and one for the event itself when its dates are known.",
    keywords: ["ics", "google calendar", "export", "outlook", "apple"],
  },
  {
    id: "reminders",
    topic: "saved",
    question: "How do reminders work?",
    answer:
      "WEST cannot send notifications yet. Instead the calendar files you download carry alarms, 7 and 1 days before by default. Change the offsets under [Settings → Notifications](/settings?tab=notifications).",
    keywords: ["alerts", "notify", "deadline", "alarm"],
  },
  {
    id: "expired",
    topic: "data",
    question: "Why did a hackathon disappear?",
    answer:
      "Listings leave the index automatically once their closing day has passed, and when a source stops returning them for a while. Saved hackathons that closed are counted on the Saved page, where you can clear them.",
    keywords: ["missing", "gone", "closed", "expire", "removed"],
  },
  {
    id: "refresh",
    topic: "data",
    question: "How often is the index updated?",
    answer:
      "A crawl runs every three hours. The Index status card in the sidebar and the [Sources](/sources) page show when the last one finished and how each source did.",
    keywords: ["crawl", "update", "frequency", "fresh", "latest"],
  },
  {
    id: "sources",
    topic: "data",
    question: "Where do the listings come from?",
    answer:
      "Hackathon platforms (Unstop, Devfolio, Devpost, MLH, lablab.ai, Reskilll, AngelHack), plus web discovery of company event pages, news and Hacker News. Web discovery respects each site's robots.txt. See live numbers on [Sources](/sources).",
    keywords: ["platforms", "unstop", "devpost", "devfolio", "mlh", "robots"],
  },
  {
    id: "merging",
    topic: "data",
    question: "Why is one hackathon listed with several sources?",
    answer:
      "When two platforms list the same hackathon, WEST merges them into one entry and keeps every link. It treats listings as the same event when the title is near-identical and the closing dates are within ten days. Two listings from the same platform are never merged, because a platform lists each event once.",
    keywords: ["duplicate", "merge", "same", "platforms"],
  },
  {
    id: "privacy",
    topic: "data",
    question: "What does WEST store about me?",
    answer:
      "WEST needs a free account, so your name and email are stored with it. Saved and starred events, preferences, theme and the recently viewed list are stored in your account so they follow you across devices, and only you can read them (a cached copy stays in this browser). Your location is used only when you press “Use my location”: the coordinates go to OpenStreetMap to find your city and are not stored. Read more on [Privacy](/privacy) or export everything under [Settings → Privacy & data](/settings?tab=privacy).",
    keywords: ["data", "cookies", "tracking", "location", "gdpr"],
  },
  {
    id: "missing-hackathon",
    topic: "community",
    question: "A hackathon is missing. Can I add it?",
    answer:
      "Not yet. Submissions need somewhere to store them, which WEST does not have. For now, check [Sources](/sources) to see whether the platform it is on is covered.",
    keywords: ["submit", "add", "report", "request"],
  },
  {
    id: "accounts",
    topic: "community",
    question: "Do I need an account? Is there team finding?",
    answer:
      "Yes, a free account (Google or email) is needed to use WEST. It syncs your saved and starred hackathons, settings and theme across devices. Create one on the [sign-up page](/signup) or manage it under [Settings → Account](/settings?tab=account). Team finding and community features are not built yet.",
    keywords: ["sign in", "login", "team", "community", "sync", "account", "google"],
  },
  {
    id: "delete-account",
    topic: "data",
    question: "How do I delete my account?",
    answer:
      "Open [Settings → Account](/settings?tab=account), scroll to Delete account and confirm by typing your email. Your account, saved and starred hackathons, settings and history are erased immediately. You can also export your data first under [Settings → Privacy & data](/settings?tab=privacy).",
    keywords: ["delete", "remove", "account", "gdpr", "erase"],
  },
];
