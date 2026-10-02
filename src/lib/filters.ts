export type Filters = {
  eventType: string[];
  location: string[];
  technology: string[];
  eligibility: string[];
  registration: string[];
  mode: string[];
  date: string;
  rewards: string;
};

export const EMPTY_FILTERS: Filters = {
  eventType: [],
  location: [],
  technology: [],
  eligibility: [],
  registration: [],
  mode: [],
  date: "Any time",
  rewards: "Any",
};

export function toggleValue(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function activeFilterCount(f: Filters) {
  return (
    f.eventType.length +
    f.location.length +
    f.technology.length +
    f.eligibility.length +
    f.registration.length +
    f.mode.length +
    (f.date !== "Any time" ? 1 : 0) +
    (f.rewards !== "Any" ? 1 : 0)
  );
}
