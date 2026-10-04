import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";

import { SORT_OPTIONS, SUGGESTION_CHIPS, type SortOption } from "@/data/opportunities";
import { filterOpportunities } from "@/lib/opportunities";
import { searchOpportunities } from "@/lib/api";
import {
  exploreFilterCount,
  exploreSearchSchema,
  fromFilters,
  parseExploreSearch,
  toFilters,
  toQuery,
} from "@/lib/explore-search";
import { useExploreSearch } from "@/lib/use-explore-search";
import { SearchBar, SuggestionChips } from "@/components/west/SearchBar";
import { FilterSidebar } from "@/components/west/FilterSidebar";
import { EventCard } from "@/components/west/EventCard";
import { EmptyResults } from "@/components/west/EmptyResults";
import { LoadingSearch } from "@/components/west/CrawlerStatus";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/explore")({
  validateSearch: exploreSearchSchema,
  // Keep the URL short: parameters that equal their default are not written.
  search: { middlewares: [stripSearchParams(parseExploreSearch({}))] },
  head: () => ({
    meta: [
      { title: "Explore hackathons — WEST" },
      {
        name: "description",
        content:
          "Every open hackathon in one index, ordered by when it closes. Filter by location, fee and theme.",
      },
      { property: "og:title", content: "Explore hackathons — WEST" },
      {
        property: "og:description",
        content: "Every open hackathon in one index, ordered by when it closes.",
      },
    ],
  }),
  component: ExplorePage,
});

const PER_PAGE = 24;

function ExplorePage() {
  const { search, update, reset } = useExploreSearch();
  const [page, setPage] = useState(1);
  const [mobileFilters, setMobileFilters] = useState(false);

  const eventsQuery = useQuery({
    queryKey: ["opportunities", "all"],
    queryFn: () => searchOpportunities({ perPage: 2000 }),
    staleTime: 5 * 60 * 1000,
  });
  const loading = eventsQuery.isLoading;
  const filters = toFilters(search);
  const filterCount = exploreFilterCount(search);

  const all = useMemo(
    () => filterOpportunities(toQuery(search), eventsQuery.data?.results ?? []),
    [search, eventsQuery.data?.results],
  );
  const visible = all.slice(0, page * PER_PAGE);

  const panel = (
    <FilterSidebar
      filters={filters}
      onChange={(next) => {
        setPage(1);
        update(fromFilters(next));
      }}
      onClear={() => {
        setPage(1);
        update(fromFilters(toFilters(exploreSearchSchema.parse({}))));
      }}
    />
  );

  return (
    <div id="all">
      <div className="max-w-3xl">
        <SearchBar
          key={search.q}
          initialValue={search.q}
          size="md"
          onSubmitQuery={(next) => {
            setPage(1);
            update({ q: next });
          }}
        />
        <div className="mt-3">
          <SuggestionChips
            chips={SUGGESTION_CHIPS.slice(0, 6)}
            active={search.q}
            onSelect={(chip) => {
              setPage(1);
              update({ q: chip });
            }}
          />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="sr-only">Explore hackathons</h1>
          <p className="text-xl font-semibold sm:text-2xl">
            {search.q ? `Hackathons matching “${search.q}”` : "All hackathons"}
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {loading ? "Searching indexed sources…" : `${all.length} hackathons found`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFilters((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[12.5px] font-medium transition-colors hover:border-foreground/20 lg:hidden"
          >
            <SlidersHorizontal className="size-3.5" />
            Filters
            {filterCount > 0 && ` (${filterCount})`}
          </button>
          <select
            aria-label="Sort"
            value={search.sort}
            onChange={(e) => {
              setPage(1);
              update({ sort: e.target.value as SortOption });
            }}
            className="h-9 rounded-lg border border-border bg-card px-2.5 text-[12.5px] focus:outline-none"
          >
            {SORT_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 flex gap-8">
        <div className={cn("hidden w-64 shrink-0 lg:block")}>
          <div className="sticky top-24">{panel}</div>
        </div>

        <div className="min-w-0 flex-1">
          {mobileFilters && <div className="mb-5 lg:hidden">{panel}</div>}

          {loading ? (
            <LoadingSearch />
          ) : all.length === 0 ? (
            <EmptyResults
              title="No hackathons found"
              onClear={() => {
                setPage(1);
                reset();
              }}
            />
          ) : (
            <>
              <div className="space-y-3.5">
                {visible.map((o) => (
                  <EventCard key={o.id} opportunity={o} />
                ))}
              </div>
              {visible.length < all.length ? (
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={() => setPage((p) => p + 1)}
                    className="h-10 rounded-xl border border-border bg-card px-5 text-sm font-medium transition-all hover:border-foreground/20 hover:shadow-soft"
                  >
                    Load more ({all.length - visible.length} remaining)
                  </button>
                </div>
              ) : (
                <p className="mt-6 text-center text-[12.5px] text-muted-foreground">
                  End of results — {all.length} of {all.length} shown
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
