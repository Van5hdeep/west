import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Page numbers to show: always the first and last, the current page with one neighbour each
 * side, and "gap" where pages are skipped. 1 … 4 5 6 … 22
 */
export function pageItems(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((page, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && page - prev > 1) out.push("gap");
    out.push(page);
  });
  return out;
}

type PaginationProps = {
  page: number;
  total: number;
  onPage: (page: number) => void;
};

const base =
  "inline-flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-full border px-3 text-[14px] font-medium tabular-nums transition-colors disabled:cursor-default disabled:opacity-40";

export function Pagination({ page, total, onPage }: PaginationProps) {
  if (total <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className={cn(base, "border-border bg-card hover:border-signal/30")}
      >
        <ChevronLeft className="size-4" />
      </button>
      {pageItems(page, total).map((item, i) =>
        item === "gap" ? (
          <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-muted-foreground">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPage(item)}
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
            className={cn(
              base,
              item === page
                ? "border-signal/40 bg-signal-soft text-signal"
                : "border-border bg-card hover:border-signal/30",
            )}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page >= total}
        aria-label="Next page"
        className={cn(base, "border-border bg-card hover:border-signal/30")}
      >
        <ChevronRight className="size-4" />
      </button>
    </nav>
  );
}
