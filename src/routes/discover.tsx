import { createFileRoute, redirect } from "@tanstack/react-router";

import { compactExploreSearch, parseExploreSearch } from "@/lib/explore-search";

/** Old discover page: Explore now opens on the trending banner above the full list. */
export const Route = createFileRoute("/discover")({
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/explore",
      search: compactExploreSearch(parseExploreSearch(search)) as never,
      replace: true,
    });
  },
});
