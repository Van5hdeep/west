import { Bookmark } from "lucide-react";
import { toast } from "sonner";

import type { Opportunity } from "@/data/opportunities";
import { cn } from "@/lib/utils";
import { useSaved } from "@/lib/saved-store";

export function SaveButton({
  id,
  event,
  size = "default",
  savedLabel = "Saved",
  className,
}: {
  id: string;
  /** Pass it when you have it: a small copy is kept with the saved event for the account. */
  event?: Opportunity;
  size?: "default" | "icon";
  savedLabel?: string;
  className?: string;
}) {
  const { isSaved, toggleSaved } = useSaved();
  const saved = isSaved(id);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save hackathon"}
      title={saved ? "Remove from saved" : "Save"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSaved(id, event);
        toast(saved ? "Removed from saved" : "Saved");
      }}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border text-sm font-medium transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97]",
        size === "icon" ? "size-9" : "h-9 px-4",
        saved
          ? "border-signal/30 bg-signal-soft text-signal"
          : "border-border bg-card text-muted-foreground hover:border-signal/30 hover:text-foreground",
        className,
      )}
    >
      <Bookmark className={cn("size-4", saved && "fill-current")} />
      {size === "default" && <span>{saved ? savedLabel : "Save"}</span>}
    </button>
  );
}
