import { useRouter } from "@tanstack/react-router";
import { Fragment, type ReactNode } from "react";

/** Wraps case-insensitive matches of any search token in <mark>. */
export function highlight(text: string, tokens: string[]): ReactNode {
  const words = tokens.filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (words.length === 0) return text;
  const pattern = new RegExp(`(${words.join("|")})`, "gi");
  return text.split(pattern).map((part, index) =>
    index % 2 === 1 ? (
      <mark key={index} className="rounded-sm bg-signal-soft px-0.5 text-foreground">
        {part}
      </mark>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

const LINK = /\[([^\]]+)\]\((\/[^)]*)\)/g;

/** Renders an FAQ answer: `[label](/path)` becomes a client-side link, the rest is highlighted text. */
export function Answer({ text, tokens }: { text: string; tokens: string[] }) {
  const router = useRouter();
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    const [whole, label, href] = match;
    const start = match.index ?? 0;
    if (start > last)
      nodes.push(
        <Fragment key={`t${last}`}>{highlight(text.slice(last, start), tokens)}</Fragment>,
      );
    nodes.push(
      <a
        key={`l${start}`}
        href={href}
        onClick={(event) => {
          event.preventDefault();
          void router.navigate({ href: href! });
        }}
        className="text-signal underline underline-offset-4"
      >
        {label}
      </a>,
    );
    last = start + whole!.length;
  }
  if (last < text.length)
    nodes.push(<Fragment key={`t${last}`}>{highlight(text.slice(last), tokens)}</Fragment>);
  return <p className="max-w-[68ch] text-[15px] leading-relaxed text-muted-foreground">{nodes}</p>;
}
