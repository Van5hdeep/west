import { Star } from "lucide-react";
import { toast } from "sonner";

import type { Opportunity } from "@/data/opportunities";
import { useSaved } from "@/lib/saved-store";
import { cn } from "@/lib/utils";

/** Marks a saved hackathon as important. Starring one that isn't saved saves it too. */
export function StarButton({
  id,
  event,
  size = "default",
  className,
}: {
  id: string;
  event?: Opportunity;
  size?: "default" | "icon";
  className?: string;
}) {
  const { isStarred, isSaved, toggleStarred } = useSaved();
  const starred = isStarred(id);

  return (
    <button
      type="button"
      aria-pressed={starred}
      aria-label={starred ? "Remove star" : "Star hackathon"}
      title={starred ? "Remove star" : "Star"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const alsoSaves = !starred && !isSaved(id);
        toggleStarred(id, event);
        toast(starred ? "Star removed" : alsoSaves ? "Starred and saved" : "Starred");
      }}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border text-sm font-medium transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97]",
        size === "icon" ? "size-9" : "h-9 px-4",
        starred
          ? "border-[oklch(0.8_0.15_85/0.4)] bg-[oklch(0.8_0.15_85/0.14)] text-[oklch(0.82_0.15_85)]"
          : "border-border bg-card text-muted-foreground hover:border-signal/30 hover:text-foreground",
        className,
      )}
    >
      <Star className={cn("size-4", starred && "fill-current")} />
      {size === "default" && <span>{starred ? "Starred" : "Star"}</span>}
    </button>
  );
}
