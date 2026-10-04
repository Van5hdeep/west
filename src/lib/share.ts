import { toast } from "sonner";

import type { Opportunity } from "@/data/opportunities";

/** Web Share API where the browser has it, otherwise copy the link. */
export async function shareEvent(event: Pick<Opportunity, "id" | "name">): Promise<void> {
  const url = `${window.location.origin}/event/${encodeURIComponent(event.id)}`;
  const data = { title: event.name, text: `${event.name} on WEST`, url };

  if (typeof navigator.share === "function" && (navigator.canShare?.(data) ?? true)) {
    try {
      await navigator.share(data);
      return;
    } catch (error) {
      if ((error as Error).name === "AbortError") return; // the person closed the share sheet
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    toast.success("Link copied");
  } catch {
    toast.error("Couldn't copy the link. Copy it from the address bar instead.");
  }
}
