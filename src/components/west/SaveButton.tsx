import { Bookmark } from "lucide-react";

import { cn } from "@/lib/utils";
import { useSaved } from "@/lib/saved-store";

export function SaveButton({
  id,
  size = "default",
  savedLabel = "Saved",
  className,
}: {
  id: string;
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
      aria-label={saved ? "Unsave opportunity" : "Save opportunity"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSaved(id);
      }}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg border text-sm font-medium transition-all duration-150 active:scale-[0.97]",
        size === "icon" ? "size-9 rounded-full" : "h-9 px-3",
        saved
          ? "border-primary/20 bg-primary/10 text-primary"
          : "border-border bg-background text-muted-foreground hover:border-foreground/25 hover:text-foreground",
        className,
      )}
    >
      <Bookmark className={cn("size-4", saved && "fill-current")} />
      {size === "default" && <span>{saved ? savedLabel : "Save"}</span>}
    </button>
  );
}
