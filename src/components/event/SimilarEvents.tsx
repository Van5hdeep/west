import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { NowProvider } from "@/components/explore/Countdown";
import { EventCard } from "@/components/explore/EventCard";
import type { Opportunity } from "@/data/opportunities";
import { searchOpportunities } from "@/lib/api";
import { filterOpportunities } from "@/lib/opportunities";

/** Up to three open hackathons sharing the first theme, soonest closing first. */
export function SimilarEvents({ event }: { event: Opportunity }) {
  const { data } = useQuery({
    queryKey: ["opportunities", "all"],
    queryFn: () => searchOpportunities({ perPage: 2000 }),
    staleTime: 5 * 60_000,
  });

  const similar = useMemo(() => {
    const theme = event.themes?.[0];
    if (!theme) return [];
    return filterOpportunities({ themes: [theme] }, data?.results ?? [])
      .filter((candidate) => candidate.id !== event.id)
      .slice(0, 3);
  }, [data, event]);

  if (similar.length === 0) return null;

  return (
    <section aria-labelledby="similar-heading" className="mt-12">
      <h2 id="similar-heading" className="text-[20px] font-semibold tracking-[-0.01em]">
        Similar hackathons
      </h2>
      <NowProvider>
        <ul className="mt-4 grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
          {similar.map((candidate: Opportunity) => (
            <li key={candidate.id}>
              <EventCard event={candidate} />
            </li>
          ))}
        </ul>
      </NowProvider>
    </section>
  );
}
