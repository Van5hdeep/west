import { createFileRoute, redirect } from "@tanstack/react-router";

import { compactExploreSearch, parseExploreSearch } from "@/lib/explore-search";

/** Old search URL: lands on /explore, keeping q, category and any filter params. */
export const Route = createFileRoute("/search")({
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/explore",
      search: compactExploreSearch(parseExploreSearch(search)) as never,
      replace: true,
    });
  },
});
