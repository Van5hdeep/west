import type { Opportunity } from "@/data/opportunities";
import { closingDate } from "@/lib/event-facets";
import { daysUntil } from "@/lib/opportunities";

/**
 * Deadline reminders for saved hackathons, shown as browser notifications while WEST is open in
 * a tab. There is no push server ($0 budget), so a closed browser gets nothing; the calendar
 * alarms in downloaded .ics files still cover that case.
 */

export const SENT_KEY = "west.notified";

export type NotificationSupport = NotificationPermission | "unsupported";

export function notificationSupport(): NotificationSupport {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationSupport> {
  if (notificationSupport() === "unsupported") return "unsupported";
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export type DueReminder = { key: string; covers: string[]; event: Opportunity; days: number };

/**
 * One reminder per saved event at most: the tightest offset the deadline has reached that has
 * not been sent yet. Sending it also retires the looser offsets, so someone who was away for a
 * week gets "closes tomorrow", not three stale messages.
 */
export function dueReminders(
  events: Opportunity[],
  savedIds: string[],
  offsets: number[],
  sent: ReadonlySet<string>,
  now = new Date(),
): DueReminder[] {
  if (offsets.length === 0) return [];
  const out: DueReminder[] = [];
  for (const event of events) {
    if (!savedIds.includes(event.id)) continue;
    const days = daysUntil(closingDate(event), now);
    if (!Number.isFinite(days) || days < 0) continue;
    const reached = offsets.filter((offset) => days <= offset).sort((a, b) => a - b);
    const tightest = reached[0];
    if (tightest === undefined) continue;
    const key = `${event.id}:${tightest}`;
    if (sent.has(key)) continue;
    out.push({ key, covers: reached.map((o) => `${event.id}:${o}`), event, days });
  }
  return out;
}

export function reminderText(days: number) {
  if (days === 0) return "Registration closes today";
  if (days === 1) return "Registration closes tomorrow";
  return `Registration closes in ${days} days`;
}

export function readSent(): Set<string> {
  try {
    const raw = localStorage.getItem(SENT_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return new Set(Array.isArray(list) ? list.filter((v) => typeof v === "string") : []);
  } catch {
    return new Set();
  }
}

export function writeSent(sent: Set<string>) {
  try {
    // Keep the newest few hundred keys; old events have long since closed.
    localStorage.setItem(SENT_KEY, JSON.stringify([...sent].slice(-500)));
  } catch {
    /* storage unavailable */
  }
}

export function showNotification(title: string, options: NotificationOptions & { url?: string }) {
  const { url, ...rest } = options;
  try {
    const notification = new Notification(title, { icon: "/favicon.ico", ...rest });
    if (url) {
      notification.onclick = () => {
        window.focus();
        window.location.assign(url);
        notification.close();
      };
    }
    return true;
  } catch {
    return false; // e.g. Android Chrome, which only allows service-worker notifications
  }
}
