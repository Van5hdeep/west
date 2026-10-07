import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback } from "react";

import { compactExploreSearch, parseExploreSearch, type ExploreSearch } from "./explore-search";

/**
 * Reads and writes the Explore URL. Typing uses `replace` so the back button is not flooded;
 * discrete filter changes push a history entry.
 */
export function useExploreSearch() {
  const search = useSearch({ from: "/_app/explore" });
  const navigate = useNavigate();

  const update = useCallback(
    (patch: Partial<ExploreSearch>, options?: { replace?: boolean }) => {
      void navigate({
        to: "/explore",
        // Any change other than turning the page starts again from page 1.
        search: (prev) => compactExploreSearch(parseExploreSearch({ ...prev, page: 1, ...patch })),
        replace: options?.replace ?? false,
      });
    },
    [navigate],
  );

  const reset = useCallback(() => {
    void navigate({ to: "/explore", search: {}, replace: false });
  }, [navigate]);

  return { search, update, reset };
}
