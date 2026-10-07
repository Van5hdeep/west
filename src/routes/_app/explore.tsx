import {
  createFileRoute,
  redirect,
  stripSearchParams,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Flame, LayoutGrid, List, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { ActiveFilterChips, activeFilters } from "@/components/explore/ActiveFilterChips";
import { NowProvider } from "@/components/explore/Countdown";
import { EventGrid } from "@/components/explore/EventGrid";
import { FilterPanel } from "@/components/explore/FilterPanel";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/explore/ListStates";
import { NearbyEmpty } from "@/components/explore/NearbyEmpty";
import { ScopeSwitch } from "@/components/explore/ScopeSwitch";
import { scrollToElement } from "@/components/motion/SmoothScroll";
import { TrendingBanner } from "@/components/explore/TrendingBanner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SORT_OPTIONS, type SortOption } from "@/data/opportunities";
import { useIsMobile } from "@/hooks/use-mobile";
import { fetchCrawlerStatus, searchOpportunities } from "@/lib/api";
import {
  exploreFilterCount,
  compactExploreSearch,
  exploreSearchSchema,
  parseExploreSearch,
  toQuery,
  type ExploreSearch,
} from "@/lib/explore-search";
import { rememberExploreSearch } from "@/lib/last-explore";
import { hottestTitle, pickHottest, regionFor, scopeOf, type Scope } from "@/lib/hottest";
import { useUserLocation } from "@/lib/location-store";
import { isOnboarded } from "@/lib/onboarding";
import { filterOpportunities } from "@/lib/opportunities";
import { usePreferences } from "@/lib/preferences-store";
import { useExploreSearch } from "@/lib/use-explore-search";

export const Route = createFileRoute("/_app/explore")({
  validateSearch: exploreSearchSchema,
  // First visit: the permissions page comes before Explore. Storage only exists in the browser,
  // so a server-rendered first load is caught by the effect in ExplorePage instead.
  beforeLoad: ({ location }) => {
    if (typeof window !== "undefined" && !isOnboarded()) {
      throw redirect({ to: "/welcome", search: { redirect: location.href }, replace: true });
    }
  },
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

/** Page title for a sidebar view: exactly one narrowing filter and nothing else. */
function viewTitle(search: ExploreSearch, place: string | undefined): string | null {
  if (search.q || exploreFilterCount(search) !== 1) return null;
  if (search.region[0] === "Nearby")
    return place ? `Hackathons near ${place}` : "Hackathons near you";
  if (search.region[0] === "India") return "Hackathons in India";
  if (search.region[0] === "Outside India") return "Hackathons worldwide";
  if (search.region[0] === "Online") return "Online hackathons";
  if (search.fee[0] === "Free") return "Free to enter";
  if (search.fee[0] === "Paid") return "Paid entry";
  if (search.themes[0]) return `${search.themes[0]} hackathons`;
  return null;
}

function ExplorePage() {
  const { search, update, reset } = useExploreSearch();
  const isMobile = useIsMobile();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [queryText, setQueryText] = useState(search.q);
  const navigate = useNavigate();
  const {
    location: place,
    status: locationStatus,
    ready: locationReady,
    request,
  } = useUserLocation();
  const near = place ?? undefined;

  useEffect(() => {
    if (!isOnboarded()) {
      void navigate({
        to: "/welcome",
        search: { redirect: window.location.pathname + window.location.search },
        replace: true,
      });
    }
  }, [navigate]);

  // Settings → Preferences: start from the saved defaults, but only when Explore is opened with
  // no filters of its own. They are written into the URL once, so the view stays shareable.
  const { prefs, ready } = usePreferences();
  const rawSearch = useRouterState({ select: (state) => state.location.search });
  const appliedDefaults = useRef(false);
  useEffect(() => {
    if (!ready || !locationReady || appliedDefaults.current) return;
    appliedDefaults.current = true;
    if (Object.keys(rawSearch).length > 0) return;
    const { region, sort, themes, view } = prefs.defaults;
    const patch: Partial<ExploreSearch> = {};
    // "Nearby" as a default only makes sense while a location is stored.
    if (region !== "Any" && (region !== "Nearby" || place)) patch.region = [region];
    if (sort !== "Closing Soon") patch.sort = sort;
    if (themes.length > 0) patch.themes = themes;
    if (view !== "grid") patch.view = view;
    if (Object.keys(patch).length > 0) update(patch, { replace: true });
  }, [ready, locationReady, place, prefs.defaults, rawSearch, update]);

  const events = useQuery({
    queryKey: ["opportunities", "all"],
    queryFn: () => searchOpportunities({ perPage: 2000 }),
    staleTime: 5 * 60_000,
  });
  const status = useQuery({
    queryKey: ["crawler-status"],
    queryFn: fetchCrawlerStatus,
    staleTime: 60_000,
  });

  useEffect(() => rememberExploreSearch(compactExploreSearch(search)), [search]);

  // Typing replaces the history entry after a short pause; the URL stays the source of truth.
  useEffect(() => setQueryText(search.q), [search.q]);
  useEffect(() => {
    if (queryText.trim() === search.q) return;
    const id = window.setTimeout(() => update({ q: queryText.trim() }, { replace: true }), 250);
    return () => window.clearTimeout(id);
  }, [queryText, search.q, update]);

  const query = useMemo(() => ({ ...toQuery(search), near }), [search, near]);
  const results = useMemo(
    () => filterOpportunities(query, events.data?.results ?? []),
    [query, events.data],
  );
  const hottest = useMemo(
    () => pickHottest(events.data?.results ?? [], query, near),
    [events.data, query, near],
  );
  const placeName = place?.city ?? place?.district;
  const active = activeFilters(search, update, placeName);
  const title = viewTitle(search, placeName);
  const scope = scopeOf(search.region);
  const nearbyWithoutPlace = search.region.includes("Nearby") && !place;

  const chooseScope = async (next: Scope) => {
    if (next === "nearby" && !place) {
      const found = await request();
      if (!found) {
        toast("Location is off", {
          description: "Allow location for this site in your browser to see hackathons near you.",
        });
        return;
      }
    }
    update({ region: regionFor(next) });
  };

  const listTop = useRef<HTMLElement>(null);
  const goToPage = (page: number) => {
    update({ page });
    if (listTop.current) scrollToElement(listTop.current);
  };

  const panel = <FilterPanel search={search} update={update} onClear={reset} />;
  const loading = events.isLoading;

  return (
    <NowProvider>
      <div className="space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[clamp(28px,3.4vw,44px)] font-normal leading-[1.05] tracking-[-0.03em]">
              {title ?? "Explore"}
            </h1>
            <p className="mt-2 font-mono text-[13px] text-muted-foreground">
              {status.data
                ? `${status.data.indexed.toLocaleString("en-IN")} open hackathons${
                    status.data.lastCrawl
                      ? ` · updated ${formatDistanceToNow(new Date(status.data.lastCrawl), { addSuffix: true })}`
                      : ""
                  }`
                : " "}
            </p>
          </div>
          <ScopeSwitch
            value={scope}
            onChange={(next) => void chooseScope(next)}
            place={placeName}
            locating={locationStatus === "locating"}
          />
        </header>

        {!search.q && hottest.events.length >= 3 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="inline-flex items-center gap-2 text-[20px] font-semibold tracking-[-0.01em]">
                <Flame className="size-5 text-signal" aria-hidden="true" />
                {hottestTitle(hottest.scope, placeName)}
              </h2>
              {hottest.widened && (
                <p className="text-[13px] text-muted-foreground">
                  {scope === "nearby"
                    ? `Not many near ${placeName ?? "you"} yet, so this is the wider pick.`
                    : "Not many here yet, so this is the wider pick."}
                </p>
              )}
            </div>
            <TrendingBanner events={hottest.events} />
          </div>
        )}

        <section ref={listTop} id="all" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="mr-auto text-[20px] font-semibold tracking-[-0.01em]">
              {search.q ? `Matching “${search.q}”` : "All hackathons"}{" "}
              {!loading && (
                <span className="ml-1 font-mono text-[14px] font-normal text-muted-foreground">
                  {results.length}
                </span>
              )}
            </h2>

            <label className="relative min-w-[200px] flex-1 sm:max-w-[280px] sm:flex-none">
              <span className="sr-only">Search hackathons</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search this list"
                className="h-10 w-full rounded-full border border-input bg-card pl-10 pr-4 text-[14px] outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-signal"
              />
            </label>

            <Select
              value={search.sort}
              onValueChange={(sort) => update({ sort: sort as SortOption })}
            >
              <SelectTrigger aria-label="Sort" className="h-10 w-[170px] rounded-full bg-card px-4">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option} value={option}>
                    Sort: {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <ToggleGroup
              type="single"
              value={search.view}
              onValueChange={(view) => view && update({ view: view as "grid" | "list" })}
              aria-label="Layout"
              className="rounded-full border border-border bg-card p-1"
            >
              <ToggleGroupItem
                value="grid"
                aria-label="Grid view"
                className="size-8 rounded-full data-[state=on]:bg-signal-soft data-[state=on]:text-signal"
              >
                <LayoutGrid className="size-4" />
              </ToggleGroupItem>
              <ToggleGroupItem
                value="list"
                aria-label="List view"
                className="size-8 rounded-full data-[state=on]:bg-signal-soft data-[state=on]:text-signal"
              >
                <List className="size-4" />
              </ToggleGroupItem>
            </ToggleGroup>

            <Button
              variant="secondary"
              className="h-10 xl:hidden"
              onClick={() => setFiltersOpen(true)}
            >
              <SlidersHorizontal />
              Filters
              {exploreFilterCount(search) > 0 && (
                <span className="font-mono text-muted-foreground">
                  ({exploreFilterCount(search)})
                </span>
              )}
            </Button>
          </div>

          <ActiveFilterChips filters={active} onClearAll={reset} />

          <div className="flex items-start gap-8">
            <div className="min-w-0 flex-1">
              {events.isError ? (
                <ErrorState onRetry={() => void events.refetch()} />
              ) : loading ? (
                <ListSkeleton view={search.view} />
              ) : nearbyWithoutPlace ? (
                <NearbyEmpty
                  kind="no-location"
                  locating={locationStatus === "locating"}
                  onScope={(next) => void chooseScope(next)}
                />
              ) : results.length === 0 && scope === "nearby" ? (
                <NearbyEmpty
                  kind="nothing-near"
                  place={placeName}
                  onScope={(next) => void chooseScope(next)}
                />
              ) : results.length === 0 ? (
                <EmptyState lastFilter={active.at(-1)} onClearAll={reset} />
              ) : (
                <EventGrid
                  events={results}
                  view={search.view}
                  page={search.page}
                  onPage={goToPage}
                />
              )}
            </div>
            <div className="sticky top-24 hidden w-[280px] shrink-0 xl:block">{panel}</div>
          </div>
        </section>
      </div>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent
          side={isMobile ? "bottom" : "right"}
          className="max-h-[88vh] overflow-y-auto bg-background sm:max-w-sm max-sm:rounded-t-2xl"
        >
          <SheetTitle className="sr-only">Filters</SheetTitle>
          <SheetDescription className="sr-only">Narrow the list of hackathons.</SheetDescription>
          <div className="mt-6">{panel}</div>
        </SheetContent>
      </Sheet>
    </NowProvider>
  );
}
