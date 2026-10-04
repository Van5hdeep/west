import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

export function SearchBar({
  initialValue = "",
  size = "lg",
  autoFocus = false,
  onSubmitQuery,
  className,
}: {
  initialValue?: string | undefined;
  size?: "lg" | "md" | undefined;
  autoFocus?: boolean | undefined;
  onSubmitQuery?: ((q: string) => void) | undefined;
  className?: string | undefined;
}) {
  const [value, setValue] = useState(initialValue);
  const navigate = useNavigate();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (onSubmitQuery) {
      onSubmitQuery(q);
      return;
    }
    navigate({ to: "/explore", search: { q } });
  }

  return (
    <form
      onSubmit={submit}
      className={cn(
        "group flex w-full items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-search transition-all duration-200 focus-within:border-foreground/20 focus-within:shadow-lift",
        size === "md" && "rounded-xl p-1.5",
        className,
      )}
    >
      <Search
        className={cn(
          "ml-2 shrink-0 text-muted-foreground transition-colors group-focus-within:text-foreground",
          size === "lg" ? "size-5" : "size-4",
        )}
      />
      <input
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search hackathons, AI events, coding competitions..."
        aria-label="Search opportunities"
        className={cn(
          "min-w-0 flex-1 bg-transparent px-1 text-foreground placeholder:text-muted-foreground focus:outline-none",
          size === "lg" ? "py-2.5 text-base" : "py-1.5 text-sm",
        )}
      />
      <button
        type="submit"
        className={cn(
          "shrink-0 rounded-xl bg-primary font-medium text-primary-foreground transition-all duration-150 hover:opacity-90 active:scale-[0.98]",
          size === "lg" ? "px-6 py-2.5 text-sm" : "px-4 py-1.5 text-sm",
        )}
      >
        Search
      </button>
    </form>
  );
}

export function SuggestionChips({
  chips,
  active,
  onSelect,
}: {
  chips: string[];
  active?: string | undefined;
  onSelect: (chip: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip}
          type="button"
          onClick={() => onSelect(chip)}
          className={cn(
            "rounded-full border px-3 py-1.5 text-[13px] font-medium transition-all duration-150 hover:-translate-y-0.5 hover:shadow-soft",
            chip === active
              ? "border-foreground/20 bg-secondary text-foreground"
              : "border-border bg-card text-muted-foreground hover:text-foreground",
          )}
        >
          {chip}
        </button>
      ))}
    </div>
  );
}
