import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";

import {
  CATEGORIES,
  SORT_OPTIONS,
  SUGGESTION_CHIPS,
  type Category,
  type SortOption,
} from "@/data/opportunities";
import { filterOpportunities } from "@/lib/opportunities";
import { searchOpportunities } from "@/lib/api";
import { EMPTY_FILTERS, activeFilterCount, type Filters } from "@/lib/filters";
import { SearchBar, SuggestionChips } from "@/components/west/SearchBar";
import { FilterSidebar } from "@/components/west/FilterSidebar";
import { EventCard } from "@/components/west/EventCard";
import { EmptyResults } from "@/components/west/EmptyResults";
import { LoadingSearch } from "@/components/west/CrawlerStatus";
import { cn } from "@/lib/utils";

type SearchParams = { q?: string | undefined; category?: string | undefined };

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    q: typeof search["q"] === "string" ? (search["q"] as string) : undefined,
    category: typeof search["category"] === "string" ? (search["category"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Search opportunities — WEST" },
      {
        name: "description",
        content:
          "Filter hackathons, conferences, competitions, workshops and open-source programs by location, technology, eligibility and deadline.",
      },
      { property: "og:title", content: "Search opportunities — WEST" },
      {
        property: "og:description",
        content: "Search and filter technology opportunities indexed from across the web.",
      },
    ],
  }),
  component: SearchPage,
});

const PER_PAGE = 5;

function SearchPage() {
  const { q, category } = Route.useSearch();
  const navigate = useNavigate();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortOption>("Recommended");
  const [page, setPage] = useState(1);
  const [mobileFilters, setMobileFilters] = useState(false);

  const activeCategory = (CATEGORIES as readonly string[]).includes(category ?? "")
    ? (category as Category)
    : "All";

  const eventsQuery = useQuery({
    queryKey: ["opportunities", "all"],
    queryFn: () => searchOpportunities({ perPage: 100, sort: "Newest" }),
    staleTime: 5 * 60 * 1000,
  });
  const loading = eventsQuery.isLoading;

  const resetPage = () => setPage(1);

  const all = useMemo(
    () =>
      filterOpportunities(
        { ...filters, q, category: activeCategory, sort },
        eventsQuery.data?.results ?? [],
      ),
    [filters, q, activeCategory, sort, eventsQuery.data?.results],
  );

  const visible = all.slice(0, page * PER_PAGE);
  const heading =
    activeCategory !== "All"
      ? q
        ? `${activeCategory} matching “${q}”`
        : activeCategory
      : q
        ? `Opportunities matching “${q}”`
        : "All opportunities";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <SearchBar
          key={q}
          initialValue={q ?? ""}
          size="md"
          onSubmitQuery={(next) => {
            resetPage();
            navigate({ to: "/search", search: { q: next, category } });
          }}
        />
        <div className="mt-3">
          <SuggestionChips
            chips={SUGGESTION_CHIPS.slice(0, 6)}
            active={q}
            onSelect={(chip) => {
              resetPage();
              navigate({ to: "/search", search: { q: chip, category } });
            }}
          />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl">{heading}</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {loading ? "Searching indexed sources…" : `${all.length} opportunities found`}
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
            {activeFilterCount(filters) > 0 && ` (${activeFilterCount(filters)})`}
          </button>
          <select
            value={sort}
            onChange={(e) => {
              resetPage();
              setSort(e.target.value as SortOption);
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
        <div className={cn("w-64 shrink-0", "hidden lg:block")}>
          <div className="sticky top-24">
            <FilterSidebar
              filters={filters}
              onChange={(next) => {
                resetPage();
                setFilters(next);
              }}
              onClear={() => {
                resetPage();
                setFilters(EMPTY_FILTERS);
              }}
            />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          {mobileFilters && (
            <div className="mb-5 lg:hidden">
              <FilterSidebar
                filters={filters}
                onChange={(next) => {
                  resetPage();
                  setFilters(next);
                }}
                onClear={() => {
                  resetPage();
                  setFilters(EMPTY_FILTERS);
                }}
              />
            </div>
          )}

          {loading ? (
            <LoadingSearch />
          ) : all.length === 0 ? (
            <EmptyResults
              title={
                activeCategory === "All"
                  ? "No opportunities found"
                  : `No ${activeCategory.toLowerCase()} found`
              }
              onClear={() => {
                setFilters(EMPTY_FILTERS);
                navigate({ to: "/search", search: {} });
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
