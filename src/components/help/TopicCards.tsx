import { Bookmark, Compass, Database, Filter, Users, type LucideIcon } from "lucide-react";

import { FAQ_TOPICS, type FaqTopic } from "@/content/faq";

const ICONS: Record<FaqTopic, LucideIcon> = {
  "getting-started": Compass,
  filters: Filter,
  saved: Bookmark,
  data: Database,
  community: Users,
};

/** Jumps to the matching FAQ group (and clears any search so the group is visible). */
export function TopicCards({ onPick }: { onPick: (topic: FaqTopic) => void }) {
  return (
    <ul className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(180px,1fr))]">
      {FAQ_TOPICS.map((topic) => {
        const Icon = ICONS[topic.id];
        return (
          <li key={topic.id}>
            <button
              type="button"
              onClick={() => onPick(topic.id)}
              className="group flex h-full w-full cursor-pointer flex-col gap-3 rounded-lg border border-border bg-card p-5 text-left transition-[border-color,box-shadow] duration-150 hover:border-signal/30 hover:shadow-lift"
            >
              <Icon className="size-8 text-signal" strokeWidth={1.5} />
              <span className="flex items-center gap-2 text-[15px] font-semibold">
                {topic.title}
                {topic.soon && (
                  <span className="rounded-full bg-iris-2/20 px-2 py-0.5 text-[11px] font-medium text-foreground">
                    Soon
                  </span>
                )}
              </span>
              <span className="text-[13px] leading-snug text-muted-foreground">
                {topic.description}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
