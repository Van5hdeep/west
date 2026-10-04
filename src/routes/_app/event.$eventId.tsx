import { useEffect } from "react";

import { closingDate } from "@/lib/event-facets";
import { recordRecent } from "@/lib/recent-store";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ExternalLink,
  Globe,
  Link2,
  MapPin,
  ShieldCheck,
  Trophy,
  Users,
} from "lucide-react";

import { formatDate, formatRange, formatSaves } from "@/lib/opportunities";
import { fetchOpportunity } from "@/lib/api";
import {
  DeadlineBadge,
  EventBadge,
  ModeBadge,
  SourceLogo,
  TechnologyTag,
} from "@/components/west/badges";
import { OrganizerAvatar } from "@/components/west/EventCard";
import { SaveButton } from "@/components/west/SaveButton";
import { DeadlineAlerts } from "@/components/west/DeadlineAlerts";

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
  component: EventDetails,
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border pt-6">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      <div className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function EventDetails() {
  const { opportunity: o } = Route.useLoaderData();
  useEffect(() => recordRecent(o.id), [o.id]);

  return (
    <div className="mx-auto max-w-6xl">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> Back to results
      </Link>

      <div className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start gap-4">
          <OrganizerAvatar initials={o.organizerInitials} className="size-12" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <EventBadge>{o.eventType}</EventBadge>
              <ModeBadge mode={o.mode} />
              <DeadlineBadge deadline={closingDate(o)} />
            </div>
            <h1 className="mt-3 text-2xl font-semibold leading-tight sm:text-3xl">{o.name}</h1>
            <p className="mt-1.5 text-[14px] text-muted-foreground">
              Organized by <span className="font-medium text-foreground/85">{o.organizer}</span> ·{" "}
              {formatSaves(o.saves)} saves on WEST
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <SaveButton id={o.id} className="h-10 px-4" />
            <a
              href={o.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98] sm:flex-none"
            >
              Visit Official Website <ExternalLink className="size-3.5" />
            </a>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: <MapPin className="size-3.5" />, label: "Location", value: o.location },
            {
              icon: <CalendarDays className="size-3.5" />,
              label: "Event dates",
              value: formatRange(o.startDate, o.endDate),
            },
            {
              icon: <Globe className="size-3.5" />,
              label: "Registration deadline",
              value: formatDate(closingDate(o)),
            },
            {
              icon: <Trophy className="size-3.5" />,
              label: "Prize / rewards",
              value: o.prize ?? "No cash prize",
            },
            {
              icon: <Globe className="size-3.5" />,
              label: "Registration fee",
              value: o.fee === "Free" ? "Free" : o.fee === "Paid" ? "Paid" : "Not stated",
            },
          ].map((row) => (
            <div key={row.label}>
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                {row.icon}
                {row.label}
              </dt>
              <dd className="mt-1.5 text-[13.5px] font-medium">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section>
            <h2 className="text-[15px] font-semibold">About</h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{o.about}</p>
          </section>

          <Section title="Eligibility">
            <ul className="space-y-1.5">
              {o.eligibility.map((e) => (
                <li key={e} className="flex items-center gap-2">
                  <Users className="size-3.5" /> {e}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Themes / Technologies">
            <div className="flex flex-wrap gap-1.5">
              {o.technologies.map((t) => (
                <TechnologyTag key={t} label={t} />
              ))}
            </div>
          </Section>

          <Section title="Timeline">
            <ol className="relative space-y-4 border-l border-border pl-5">
              {o.timeline.map((t) => (
                <li key={t.label + t.date} className="relative">
                  <span className="absolute -left-[23px] top-1.5 size-2 rounded-full border border-border bg-card" />
                  <p className="text-[13.5px] font-medium text-foreground">{t.label}</p>
                  <p className="text-[12.5px] text-muted-foreground">{formatDate(t.date)}</p>
                </li>
              ))}
            </ol>
          </Section>

          <Section title="Prizes & Benefits">
            <ul className="space-y-1.5">
              {[...(o.prize ? [o.prize] : []), ...o.benefits].map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-ok" /> {b}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Location">
            <p className="flex items-center gap-2">
              <MapPin className="size-3.5" /> {o.location} · {o.mode}
            </p>
            <div className="mt-3 flex h-36 items-center justify-center rounded-xl border border-dashed border-border bg-surface text-[12.5px] text-muted-foreground">
              Map preview unavailable in this prototype
            </div>
          </Section>

          <Section title="Important Links">
            <ul className="space-y-2">
              {o.links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-[13.5px] text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground/40"
                  >
                    <Link2 className="size-3.5" /> {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <h3 className="text-sm font-semibold">Source Information</h3>
            <p className="mt-1.5 text-[12.5px] text-muted-foreground">
              WEST aggregated this listing from the following sources.
            </p>
            <ul className="mt-3 space-y-2">
              {o.sources.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2 text-[12.5px] transition-colors hover:border-foreground/20"
                  >
                    <span className="flex items-center gap-1.5">
                      <SourceLogo source={s.name} logoUrl={s.logoUrl} />
                      {s.name}
                      {s.official && <ShieldCheck className="size-3.5 text-ok" />}
                    </span>
                    <ExternalLink className="size-3.5 text-muted-foreground" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <span className="size-1.5 rounded-full bg-ok" />
              Last checked by WEST: {o.indexedMinutesAgo} minutes ago
            </p>
            {o.verifiedSource && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-ok">
                <ShieldCheck className="size-3.5" /> Verified Source
              </p>
            )}
          </div>

          <DeadlineAlerts />
        </aside>
      </div>
    </div>
  );
}
