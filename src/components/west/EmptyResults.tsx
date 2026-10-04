import { SearchX } from "lucide-react";

export function EmptyResults({
  title = "No opportunities found",
  message = "Try expanding your date range or searching for another technology.",
  onClear,
}: {
  title?: string | undefined;
  message?: string | undefined;
  onClear?: (() => void) | undefined;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-surface px-6 py-16 text-center">
      <span className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground">
        <SearchX className="size-5" />
      </span>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="max-w-sm text-sm text-muted-foreground">{message}</p>
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          className="mt-2 h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-all hover:opacity-90 active:scale-[0.98]"
        >
          Clear Filters
        </button>
      )}
    </div>
  );
}
