import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, Flag, LifeBuoy, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Answer, highlight } from "@/components/help/Answer";
import { TopicCards } from "@/components/help/TopicCards";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FAQ, FAQ_TOPICS, type FaqEntry, type FaqTopic } from "@/content/faq";

export const Route = createFileRoute("/_app/help")({
  head: () => ({
    meta: [
      { title: "Help & Support — WEST" },
      {
        name: "description",
        content:
          "Answers about how WEST finds hackathons, how often it updates, filters, saving and privacy.",
      },
    ],
  }),
  component: HelpPage,
});

const SHORTCUTS: [keys: string, does: string][] = [
  ["Ctrl K  ·  ⌘ K", "Search hackathons, filters and pages"],
  ["/", "Open search (when not typing in a field)"],
  ["Ctrl B  ·  ⌘ B", "Collapse or expand the sidebar"],
  ["Esc", "Close a dialog or the search"],
  ["← →", "Change slide on the trending banner"],
];

function matches(entry: FaqEntry, tokens: string[]) {
  if (tokens.length === 0) return true;
  const haystack = [entry.question, entry.answer, ...(entry.keywords ?? [])]
    .join(" ")
    .toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}

function HelpPage() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState("");
  const tokens = useMemo(
    () =>
      query
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => t.length > 1),
    [query],
  );

  const visible = useMemo(() => FAQ.filter((entry) => matches(entry, tokens)), [tokens]);
  const grouped = FAQ_TOPICS.map((topic) => ({
    topic,
    entries: visible.filter((entry) => entry.topic === topic.id),
  })).filter((group) => group.entries.length > 0);

  // /help#faq-expired opens that answer.
  useEffect(() => {
    const openFromHash = () => {
      const id = window.location.hash.replace(/^#faq-/, "");
      if (!id || id === window.location.hash.replace(/^#/, "")) return;
      if (!FAQ.some((entry) => entry.id === id)) return;
      setQuery("");
      setOpen(id);
      window.setTimeout(
        () => document.getElementById(`faq-${id}`)?.scrollIntoView({ block: "center" }),
        50,
      );
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  const pickTopic = (topic: FaqTopic) => {
    setQuery("");
    window.setTimeout(
      () =>
        document
          .getElementById(`topic-${topic}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      30,
    );
  };

  return (
    <div className="mx-auto max-w-[960px] space-y-14 pb-8">
      <section id="getting-started" className="pt-4 text-center">
        <h1 className="font-display text-[clamp(32px,5vw,52px)] font-normal leading-[1.08] tracking-[-0.03em]">
          How can we{" "}
          <span className="relative inline-block">
            help
            <svg
              aria-hidden="true"
              viewBox="0 0 120 12"
              preserveAspectRatio="none"
              className="absolute -bottom-2 left-0 h-3 w-full text-signal"
            >
              <path
                d="M2 8 C 30 2, 70 2, 118 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
          </span>{" "}
          you?
        </h1>

        <form
          role="search"
          onSubmit={(event) => event.preventDefault()}
          className="mx-auto mt-8 flex h-[52px] max-w-[560px] items-center gap-2 rounded-full border border-input bg-card pl-5 pr-1.5 focus-within:border-signal"
        >
          <label className="sr-only" htmlFor="help-search">
            Search help
          </label>
          <input
            id="help-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search answers, e.g. “free”, “calendar”, “expired”"
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            aria-label="Search"
            className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground"
          >
            <Search className="size-4" />
          </button>
        </form>
      </section>

      {!query && <TopicCards onPick={pickTopic} />}

      <section aria-live="polite">
        {grouped.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface px-6 py-14 text-center">
            <p className="text-[15px] text-foreground">No answers for “{query.trim()}”.</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-3 cursor-pointer text-[14px] text-signal underline underline-offset-4"
            >
              Browse all topics
            </button>
          </div>
        ) : (
          <Accordion
            type="single"
            collapsible
            value={open}
            onValueChange={setOpen}
            className="space-y-10"
          >
            {grouped.map(({ topic, entries }) => (
              <div key={topic.id} id={`topic-${topic.id}`} className="scroll-mt-24">
                <h2 className="font-display text-[22px] font-normal tracking-[-0.02em]">
                  {topic.title}
                  {topic.soon && (
                    <span className="ml-3 rounded-full bg-iris-2/20 px-2 py-0.5 align-middle font-sans text-[11px] font-medium text-foreground">
                      Soon
                    </span>
                  )}
                </h2>
                <div className="mt-3">
                  {entries.map((entry) => (
                    <AccordionItem key={entry.id} value={entry.id} id={`faq-${entry.id}`}>
                      <AccordionTrigger className="text-left text-[15px] font-medium">
                        {highlight(entry.question, tokens)}
                      </AccordionTrigger>
                      <AccordionContent>
                        <Answer text={entry.answer} tokens={tokens} />
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </div>
              </div>
            ))}
          </Accordion>
        )}
      </section>

      <section aria-labelledby="contact-heading">
        <h2
          id="contact-heading"
          className="font-display text-[22px] font-normal tracking-[-0.02em]"
        >
          Still stuck?
        </h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          <ContactCard
            icon={<Flag />}
            title="Report a missing hackathon"
            body="Tell us about one we should be listing."
            soon
            to="/soon/$feature"
            params={{ feature: "report-event" }}
          />
          <ContactCard
            icon={<LifeBuoy />}
            title="Contact support"
            body="Ask a person, not a search box."
            soon
            to="/soon/$feature"
            params={{ feature: "support" }}
          />
          <ContactCard
            icon={<Activity />}
            title="Check index status"
            body="See when each source was last crawled."
            to="/sources"
          />
        </ul>
      </section>

      <section aria-labelledby="shortcuts-heading">
        <h2
          id="shortcuts-heading"
          className="font-display text-[22px] font-normal tracking-[-0.02em]"
        >
          Keyboard shortcuts
        </h2>
        <dl className="mt-4 divide-y divide-border rounded-lg border border-border bg-card">
          {SHORTCUTS.map(([keys, does]) => (
            <div key={keys} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <dt className="font-mono text-[13px]">{keys}</dt>
              <dd className="text-[14px] text-muted-foreground">{does}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

type ContactCardProps = {
  icon: React.ReactNode;
  title: string;
  body: string;
  soon?: boolean;
  to: "/soon/$feature" | "/sources";
  params?: { feature: string };
};

function ContactCard({ icon, title, body, soon, to, params }: ContactCardProps) {
  const content = (
    <>
      <span className="text-signal [&_svg]:size-7">{icon}</span>
      <span className="flex items-center gap-2 text-[15px] font-semibold">
        {title}
        {soon && (
          <span className="rounded-full bg-iris-2/20 px-2 py-0.5 text-[11px] font-medium text-foreground">
            Soon
          </span>
        )}
      </span>
      <span className="text-[13px] text-muted-foreground">{body}</span>
    </>
  );
  const className =
    "flex h-full flex-col gap-2.5 rounded-lg border border-border bg-card p-5 transition-[border-color,box-shadow] duration-150 hover:border-signal/30 hover:shadow-lift";
  return (
    <li>
      {to === "/sources" ? (
        <Link to="/sources" className={className}>
          {content}
        </Link>
      ) : (
        <Link to="/soon/$feature" params={params ?? { feature: "support" }} className={className}>
          {content}
        </Link>
      )}
    </li>
  );
}
