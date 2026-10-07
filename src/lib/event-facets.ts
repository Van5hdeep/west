/**
 * Derived event attributes shared by the crawler (when normalizing) and the
 * client (when filtering), so both agree on what "India", "AI / ML" or
 * "expired" mean.
 */

/** The day an event stops accepting people: deadline, else end, else start. */
export function closingDate(event: {
  registrationDeadline?: string | undefined;
  endDate?: string | undefined;
  startDate?: string | undefined;
}) {
  return event.registrationDeadline ?? event.endDate ?? event.startDate;
}

export function todayIso(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

/** Events without any date are kept; the crawler retires them when unseen. */
export function isExpired(event: Parameters<typeof closingDate>[0], today = todayIso()): boolean {
  const closes = closingDate(event);
  return Boolean(closes && closes < today);
}

export const HACKATHON_THEMES = [
  "AI / ML",
  "Web3 / Blockchain",
  "Web & App",
  "Cybersecurity / CTF",
  "Data Science",
  "Hardware / IoT / Space",
  "Fintech",
  "Social Impact",
  "Open Innovation",
] as const;

export type HackathonTheme = (typeof HACKATHON_THEMES)[number];

const THEME_PATTERNS: [HackathonTheme, RegExp][] = [
  [
    "AI / ML",
    /\b(ai|a\.i\.|ml|machine learning|gen ?ai|llms?|agents?|agentic|deep learning|artificial intelligence|computer vision|nlp)\b/i,
  ],
  [
    "Web3 / Blockchain",
    /\b(web3|blockchain|crypto|defi|ethereum|eth\w*|solana|nft|dao|onchain)\b/i,
  ],
  ["Web & App", /\b(web|app|apps|mobile|android|ios|frontend|full[- ]?stack|saas)\b/i],
  ["Cybersecurity / CTF", /\b(cyber|security|ctf|capture the flag|infosec|hacking challenge)\b/i],
  ["Data Science", /\b(data science|data|analytics|kaggle|datathon|visuali[sz]ation)\b/i],
  [
    "Hardware / IoT / Space",
    /\b(hardware|iot|robot\w*|embedded|drones?|space|satellite|arduino|electronics|edge)\b/i,
  ],
  ["Fintech", /\b(fintech|finance|financial|bank\w*|payments?|trading|quant\w*|insurance)\b/i],
  [
    "Social Impact",
    /\b(social|climate|sustainab\w*|health\w*|impact|education|edtech|agri\w*|energy|water|food|accessibility)\b/i,
  ],
];

export function deriveThemes(text: string): HackathonTheme[] {
  const themes = THEME_PATTERNS.filter(([, pattern]) => pattern.test(text)).map(([theme]) => theme);
  return themes.length ? themes : ["Open Innovation"];
}

const INDIA_PLACES =
  /\b(india|bharat|delhi|new delhi|mumbai|bengaluru|bangalore|hyderabad|chennai|kolkata|pune|ahmedabad|jaipur|lucknow|kanpur|noida|gurugram|gurgaon|ghaziabad|chandigarh|mohali|ludhiana|patiala|amritsar|jalandhar|indore|bhopal|nagpur|nashik|surat|vadodara|kochi|cochin|kozhikode|thiruvananthapuram|trivandrum|coimbatore|madurai|vellore|mysuru|mysore|mangalore|mangaluru|visakhapatnam|vijayawada|guntur|mangalagiri|bhubaneswar|patna|ranchi|guwahati|dehradun|shimla|hamirpur|jammu|srinagar|goa|kerala|karnataka|tamil nadu|telangana|andhra pradesh|maharashtra|gujarat|rajasthan|punjab|haryana|uttar pradesh|uttarakhand|madhya pradesh|west bengal|odisha|bihar|jharkhand|assam|himachal|kothamangalam|navi mumbai|thane|gwalior|varanasi|prayagraj|allahabad)\b/i;

let regionNames: Intl.DisplayNames | undefined;

/** Country name for an ISO 3166 alpha-2 code ("US" → "United States"). */
export function countryFromCode(code: string | undefined) {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return undefined;
  try {
    regionNames ??= new Intl.DisplayNames(["en"], { type: "region" });
    return regionNames.of(code.toUpperCase());
  } catch {
    return undefined;
  }
}

const COUNTRY_ALIASES: Record<string, string> = {
  usa: "United States",
  us: "United States",
  "united states of america": "United States",
  uk: "United Kingdom",
  england: "United Kingdom",
  uae: "United Arab Emirates",
};

let countryNames: Map<string, string> | undefined;

/** Lowercased country name → canonical name, built from every ISO region code. */
function knownCountries() {
  if (!countryNames) {
    countryNames = new Map();
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (const a of letters) {
      for (const b of letters) {
        const name = countryFromCode(a + b);
        if (name && name !== a + b) countryNames.set(name.toLowerCase(), name);
      }
    }
  }
  return countryNames;
}

function canonicalCountry(value: string | undefined) {
  const key = value?.trim().toLowerCase();
  if (!key) return undefined;
  return COUNTRY_ALIASES[key] ?? knownCountries().get(key);
}

/**
 * Country from an explicit value or the last part of a free-text location
 * ("Munich, Germany"). Indian cities and states are recognized on their own;
 * venue names are never mistaken for countries.
 */
export function inferCountry(location: string | undefined, explicit?: string | undefined) {
  const named = canonicalCountry(explicit);
  if (named) return named;
  if (explicit && INDIA_PLACES.test(explicit)) return "India";
  if (!location) return undefined;
  if (INDIA_PLACES.test(location)) return "India";
  return canonicalCountry(location.split(",").at(-1));
}

/** "Nearby" needs the person's location, so it is matched in `filterOpportunities`, not here. */
export const LOCATION_SCOPES = ["Nearby", "India", "Outside India", "Online"] as const;

export function matchesLocationScope(
  event: { mode: string; country?: string | undefined; location: string },
  scope: string,
) {
  const country = event.country ?? inferCountry(event.location);
  if (scope === "Online") return event.mode === "Online" || event.mode === "Hybrid";
  if (scope === "India") return country === "India";
  if (scope === "Outside India") return Boolean(country) && country !== "India";
  if (scope === "Nearby") return false;
  return true;
}

export const FEE_OPTIONS = ["Free", "Paid"] as const;
export type RegistrationFee = "Free" | "Paid" | "Unknown";

/**
 * Reads a fee from page text. A stated amount wins; then an explicit "no fee"
 * or "free to participate"; a bare mention of a fee counts as paid unless it
 * is waived. Anything else is unknown.
 */
export function feeFromText(text: string): RegistrationFee {
  if (
    /(₹|rs\.?|inr)\s?\d[\d,]*\s*(\/-)?\s*(per (team|person|participant)|registration)/i.test(text)
  ) {
    return "Paid";
  }
  if (
    /\b(free to (join|participate|register|enter|apply)|free registration|no (registration|entry|participation) fees?|free of cost)\b/i.test(
      text,
    )
  ) {
    return "Free";
  }
  if (
    /\b(registration|entry|participation|application) fee\b(?![^.]{0,40}\b(free|waived|nil|zero)\b)/i.test(
      text,
    )
  ) {
    return "Paid";
  }
  return "Unknown";
}
