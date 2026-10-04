/** Where landing links point: the Explore page with the matching filters pre-applied. */
export type ExploreParams = {
  sort?: "Closing Soon";
  region?: "India" | "Outside India" | "Online";
  fee?: "Free" | "Paid";
  themes?: string;
};

export function explore(params: ExploreParams = {}) {
  return { to: "/explore", search: params } as const;
}
