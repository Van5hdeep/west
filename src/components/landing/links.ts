/**
 * Where landing links point. Phase 4 swaps these to the `/explore` route with real filter params;
 * until then every link lands on the existing hackathon search.
 */
export type ExploreParams = {
  sort?: "Closing Soon";
  region?: "India" | "Outside India" | "Online";
  fee?: "Free" | "Paid";
  themes?: string;
};

export function explore(_params?: ExploreParams) {
  return { to: "/search", search: { category: "Hackathons" } } as const;
}
