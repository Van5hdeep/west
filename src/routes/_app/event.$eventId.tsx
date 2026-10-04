import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check, Link2, Users } from "lucide-react";
import { useEffect, type ReactNode } from "react";

import { EventHero } from "@/components/event/EventHero";
import { SimilarEvents } from "@/components/event/SimilarEvents";
import { SourcesList } from "@/components/event/SourcesList";
import { Button } from "@/components/ui/button";
import { fetchOpportunity } from "@/lib/api";
import { useLastExploreSearch } from "@/lib/last-explore";
import { formatDate } from "@/lib/opportunities";
import { recordRecent } from "@/lib/recent-store";

export const Route = createFileRoute("/_app/event/$eventId")({
  loader: async ({ params }) => {
    const opportunity = await fetchOpportunity(params.eventId);
    if (!opportunity) throw notFound();
    return { opportunity };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Unavailable — WEST" }, { name: "robots", content: "noindex" }] };
    }
    const o = loaderData.opportunity;
    return {
      meta: [
        { title: `${o.name} — WEST` },
        { name: "description", content: o.description },
        { property: "og:title", content: `${o.name} — ${o.organizer}` },
        { property: "og:description", content: o.description },
      ],
    };
  },
  notFoundComponent: EventGone,
  component: EventDetails,
});

function BackLink() {
  const search = useLastExploreSearch();
  return (
    <Link
      to="/explore"
      search={search as never}
      className="inline-flex items-center gap-1.5 text-[14px] text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft className="size-4" /> Back to Explore
    </Link>
  );
}

function EventGone() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-[520px] flex-col items-center justify-center text-center">
      <h1 className="font-display text-[28px] font-normal leading-tight tracking-[-0.03em]">
        This hackathon has closed or moved
      </h1>
      <p className="mt-4 text-[15px] text-muted-foreground">
        Registrations close and listings disappear automatically.
      </p>
      <Button asChild size="lg" className="mt-8">
        <Link to="/explore">Back to Explore</Link>
      </Button>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-border pt-6">
      <h2 className="text-[18px] font-semibold tracking-[-0.01em]">{title}</h2>
      <div className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function EventDetails() {
  const { opportunity: o } = Route.useLoaderData();
  useEffect(() => recordRecent(o.id), [o.id]);

  const prizes = [...(o.prize ? [o.prize] : []), ...o.benefits];
  const themes = [...(o.themes ?? []), ...o.technologies];

  return (
    <div className="space-y-6">
      <BackLink />
      <EventHero event={o} />

      <div className="grid gap-8 pt-2 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section>
            <h2 className="text-[18px] font-semibold tracking-[-0.01em]">About</h2>
            <p className="mt-3 max-w-[68ch] whitespace-pre-line text-[15px] leading-relaxed text-muted-foreground">
              {o.about || o.description}
            </p>
          </section>

          {themes.length > 0 && (
            <Section title="Themes & tech">
              <ul className="flex flex-wrap gap-1.5">
                {[...new Set(themes)].map((theme) => (
                  <li
                    key={theme}
                    className="inline-flex h-7 items-center rounded-sm bg-secondary px-2.5 text-[13px] font-medium text-secondary-foreground"
                  >
                    {theme}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {o.eligibility.length > 0 && (
            <Section title="Eligibility">
              <ul className="space-y-1.5">
                {o.eligibility.map((entry) => (
                  <li key={entry} className="flex items-center gap-2">
                    <Users className="size-4" /> {entry}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {prizes.length > 0 && (
            <Section title="Prizes & benefits">
              <ul className="space-y-1.5">
                {prizes.map((prize) => (
                  <li key={prize} className="flex items-start gap-2">
                    <Check className="mt-1 size-4 shrink-0 text-ok" /> {prize}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {o.timeline.length > 0 && (
            <Section title="Timeline">
              <ol className="relative space-y-4 border-l border-border pl-5">
                {o.timeline.map((step) => (
                  <li key={step.label + step.date} className="relative">
                    <span className="absolute -left-[25px] top-1.5 size-2 rounded-full border border-border bg-card" />
                    <p className="text-[15px] font-medium text-foreground">{step.label}</p>
                    <p className="font-mono text-[13px] text-muted-foreground">
                      {formatDate(step.date)}
                    </p>
                  </li>
                ))}
              </ol>
            </Section>
          )}

          {o.links.length > 0 && (
            <Section title="Important links">
              <ul className="space-y-2">
                {o.links.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-signal"
                    >
                      <Link2 className="size-4" /> {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>

        <aside className="space-y-4">
          <SourcesList event={o} />
          <p className="rounded-lg border border-border bg-surface p-4 text-[13px] text-muted-foreground">
            Calendar files include reminder alarms. Choose how early under{" "}
            <Link
              to="/settings"
              search={{ tab: "notifications" }}
              className="text-signal underline underline-offset-4"
            >
              Settings → Notifications
            </Link>
            .
          </p>
        </aside>
      </div>

      <SimilarEvents event={o} />
    </div>
  );
}
