import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Gift, ShieldCheck, UserX } from "lucide-react";
import { useMemo } from "react";

import { Pipeline } from "@/components/about/Pipeline";
import { Reveal } from "@/components/motion/Reveal";
import { SourceLogo } from "@/components/west/SourceLogo";
import { fetchCrawlerStatus, fetchSources, searchOpportunities } from "@/lib/api";
import { filterOpportunities } from "@/lib/opportunities";

export const Route = createFileRoute("/_app/about")({
  head: () => ({
    meta: [
      { title: "About WEST" },
      {
        name: "description",
        content:
          "WEST is an index of every open hackathon, collected from platforms and company pages, merged and ordered by when registration closes.",
      },
      { property: "og:title", content: "About WEST" },
      {
        property: "og:description",
        content: "How WEST finds, merges and retires hackathon listings.",
      },
    ],
  }),
  component: AboutPage,
});

const PRINCIPLES = [
  {
    icon: Gift,
    title: "Free",
    body: "No ads, no paywall, no premium tier. WEST runs on free infrastructure.",
  },
  {
    icon: UserX,
    title: "Free account",
    body: "Sign in with Google or email to use WEST. Your saved list, stars and settings follow you to every device.",
  },
  {
    icon: ShieldCheck,
    title: "Polite to the web",
    body: "WEST reads public pages only, respects robots.txt when discovering pages, and always links back to the original source.",
  },
];

function AboutPage() {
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

  const active = useMemo(() => (sources.data ?? []).filter((s) => s.active), [sources.data]);
  const merged = useMemo(
    () =>
      filterOpportunities({}, events.data?.results ?? []).filter((e) => e.sources.length > 1)
        .length,
    [events.data],
  );

  const indexed = status.data ? status.data.indexed.toLocaleString("en-IN") : "—";
  const lastCrawl = status.data?.lastCrawl
    ? formatDistanceToNow(new Date(status.data.lastCrawl), { addSuffix: true })
    : "not yet";

  return (
    <div className="mx-auto max-w-[1040px] space-y-16 pb-8">
      <header className="max-w-[760px]">
        <h1 className="font-display text-[clamp(32px,5vw,52px)] font-normal leading-[1.08] tracking-[-0.03em]">
          A map of every open hackathon.
        </h1>
        <p className="mt-5 max-w-[60ch] text-[16px] leading-relaxed text-muted-foreground">
          WEST is short for Web Event Scraping Tool. Instead of checking a dozen platforms, company
          pages and news sites, you open one list, ordered by the deadline you can't miss.
        </p>
      </header>

      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          Right now
        </h2>
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Open hackathons", value: indexed },
            { label: "Sources monitored", value: sources.data ? String(active.length) : "—" },
            { label: "Last crawl", value: lastCrawl },
          ].map((stat) => (
            <div key={stat.label} className="rounded-lg border border-border bg-card p-5">
              <dt className="text-eyebrow text-muted-foreground">{stat.label}</dt>
              <dd className="mt-2 font-mono text-[28px] font-medium leading-tight">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="how-heading">
        <h2 id="how-heading" className="font-display text-[26px] font-normal tracking-[-0.02em]">
          How the index works
        </h2>
        <div className="mt-6">
          <Pipeline
            stats={{
              crawl: `${active.length || "—"} sources · every 3 h`,
              understand: `${indexed} listings read`,
              merge: events.data ? `${merged} merged across platforms` : "—",
              expire: "On the closing day",
            }}
          />
        </div>
      </section>

      <section aria-labelledby="sources-heading">
        <h2
          id="sources-heading"
          className="font-display text-[26px] font-normal tracking-[-0.02em]"
        >
          Where listings come from
        </h2>
        <ul className="mt-6 grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">
          {active.map((source) => (
            <li
              key={source.id}
              className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3"
            >
              <SourceLogo
                source={source.name}
                {...(source.logoUrl ? { logoUrl: source.logoUrl } : {})}
                className="size-8"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium">{source.name}</span>
                <span className="block truncate text-[12px] text-muted-foreground">
                  {source.kind}
                </span>
              </span>
              <span className="font-mono text-[13px] text-muted-foreground">
                {source.discovered}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[14px]">
          <Link to="/sources" className="text-signal underline-offset-4 hover:underline">
            See live source status
          </Link>
        </p>
      </section>

      <section aria-labelledby="principles-heading">
        <h2
          id="principles-heading"
          className="font-display text-[26px] font-normal tracking-[-0.02em]"
        >
          Principles
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {PRINCIPLES.map((principle, index) => (
            <li key={principle.title}>
              <Reveal delay={index * 0.06} className="h-full">
                <div className="h-full rounded-lg border border-border bg-card p-5">
                  <principle.icon className="size-6 text-signal" strokeWidth={1.5} />
                  <h3 className="mt-3 text-[16px] font-semibold">{principle.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
                    {principle.body}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <footer className="border-t border-border pt-6 text-[13px] leading-relaxed text-muted-foreground">
        <p>
          Credits: hackathon data belongs to the platforms and organizers it comes from; WEST links
          back to every original listing. The globe on the home page uses land outlines from Natural
          Earth (public domain). Place lookup for “Use my location” is provided by OpenStreetMap
          Nominatim.
        </p>
      </footer>
    </div>
  );
}
