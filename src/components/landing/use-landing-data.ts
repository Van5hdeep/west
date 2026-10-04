import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { fetchCrawlerStatus, fetchSources, searchOpportunities } from "@/lib/api";
import { filterOpportunities } from "@/lib/opportunities";

/**
 * Live data for the landing scenes. Query keys match the app's, so the cache is shared
 * once visitors move into Explore. Errors are swallowed on purpose: scenes show fallbacks.
 */
export function useLandingData() {
  const status = useQuery({
    queryKey: ["crawler-status"],
    queryFn: fetchCrawlerStatus,
    staleTime: 60_000,
  });
  const sources = useQuery({ queryKey: ["sources"], queryFn: fetchSources, staleTime: 60_000 });
  const events = useQuery({
    queryKey: ["opportunities", "all"],
    queryFn: () => searchOpportunities({ perPage: 2000 }),
    staleTime: 5 * 60_000,
  });

  /** Non-expired events, soonest closing first. */
  const open = useMemo(() => filterOpportunities({}, events.data?.results ?? []), [events.data]);

  return {
    status: status.data,
    sources: sources.data,
    events: open,
    loading: events.isLoading,
  };
}
