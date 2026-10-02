import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Flame, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";

import { SORT_OPTIONS, type SortOption } from "@/data/opportunities";
import {
  filterOpportunities,
  recommendedOpportunities,
  trendingOpportunities,
} from "@/lib/opportunities";
import { fetchCrawlerStatus, searchOpportunities } from "@/lib/api";
import { EMPTY_FILTERS, activeFilterCount, type Filters } from "@/lib/filters";
import { SearchBar } from "@/components/west/SearchBar";
import { FilterBar } from "@/components/west/FilterSidebar";
import { EventCard } from "@/components/west/EventCard";
import { EmptyResults } from "@/components/west/EmptyResults";
import { CrawlerStatus, LoadingSearch } from "@/components/west/CrawlerStatus";
import { RecommendationCard, TrendingCard } from "@/components/west/TrendingCard";
import { SideRays } from "@/components/west/SideRays";

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "WEST — Find your next tech opportunity" },
      {
        name: "description",
        content:
          "Search hackathons, developer events, conferences, coding competitions and open-source programs discovered across the web by WEST.",
      },
      { property: "og:title", content: "WEST — Find your next tech opportunity" },
      {
        property: "og:description",
        content:
          "A search engine for hackathons, conferences, competitions and open-source programs.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortOption>("Recommended");
  const eventsQuery = useQuery({
    queryKey: ["opportunities", "all"],
    queryFn: () => searchOpportunities({ perPage: 100, sort: "Newest" }),
    staleTime: 5 * 60 * 1000,
  });
  const crawlerQuery = useQuery({
    queryKey: ["crawler-status"],
    queryFn: fetchCrawlerStatus,
    staleTime: 5 * 60 * 1000,
  });
  const opportunities = eventsQuery.data?.results ?? [];

  const results = useMemo(
    () => filterOpportunities({ ...filters, category: "All", sort }, opportunities),
    [filters, sort, opportunities],
  );

  const trending = trendingOpportunities(opportunities);
  const recommended = recommendedOpportunities(opportunities);
  const filtersActive = activeFilterCount(filters) > 0;

  return (
    <div>
      {/* Hero */}
      <section className="cyber-hero border-b border-border">
        <SideRays />
        <div className="relative mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <p className="hero-kicker">Open registrations, in one place</p>
          <h1 className="cyber-title mt-3 text-4xl font-semibold leading-[1] sm:text-6xl">
            Find your <span>opportunity.</span>
          </h1>
          <div className="mx-auto mt-8 max-w-2xl">
            <SearchBar />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            {crawlerQuery.data?.indexed ?? "…"} open opportunities
          </p>
        </div>
      </section>

      {/* Discover */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Discover Opportunities
            </h2>
            <p className="mt-1 text-[13.5px] text-muted-foreground">
              Fresh opportunities discovered across the web.
            </p>
          </div>
          <Link
            to="/search"
            search={{}}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Open full search <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-4">
          <CrawlerStatus stats={crawlerQuery.data} />
        </div>

        <div className="mt-4">
          <FilterBar
            filters={filters}
            onChange={setFilters}
            onClear={() => setFilters(EMPTY_FILTERS)}
            sort={sort}
            onSortChange={(s) => setSort(s as SortOption)}
            sortOptions={SORT_OPTIONS}
          />
        </div>

        {eventsQuery.isLoading ? (
          <LoadingSearch label="WEST is crawling public event sources..." />
        ) : (
          <div className="mt-5 grid gap-3.5 lg:grid-cols-2">
            {results.slice(0, 6).map((o) => (
              <EventCard key={o.id} opportunity={o} />
            ))}
          </div>
        )}

        {!eventsQuery.isLoading && results.length === 0 && (
          <div className="mt-5">
            <EmptyResults
              title="No opportunities found"
              onClear={
                filtersActive
                  ? () => {
                      setFilters(EMPTY_FILTERS);
                    }
                  : undefined
              }
            />
          </div>
        )}

        {!eventsQuery.isLoading && results.length > 6 && (
          <div className="mt-5 text-center">
            <Link
              to="/search"
              search={{}}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-5 text-sm font-medium transition-all hover:border-foreground/20 hover:shadow-soft"
            >
              See all {results.length} results <ArrowRight className="size-4" />
            </Link>
          </div>
        )}
      </section>

      {/* Trending */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold sm:text-2xl">
          <Flame className="size-5 text-urgent" /> Trending Now
        </h2>
        <p className="mt-1 text-[13.5px] text-muted-foreground">
          Most saved opportunities across WEST this week.
        </p>
        <div className="no-scrollbar -mx-4 mt-5 flex gap-3.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {trending.map((o, i) => (
            <TrendingCard key={o.id} opportunity={o} rank={i + 1} />
          ))}
        </div>
      </section>

      {/* For you */}
      <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold sm:text-2xl">
          <Sparkles className="size-5 text-signal" /> Recommended For You
        </h2>
        <p className="mt-1 text-[13.5px] text-muted-foreground">
          Based on your interests in AI, open source and software development.
        </p>
        <div className="mt-5 grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {recommended.map((o) => (
            <RecommendationCard key={o.id} opportunity={o} />
          ))}
        </div>
      </section>
    </div>
  );
}
