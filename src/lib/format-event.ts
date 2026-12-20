import { format, parseISO } from "date-fns";
import { formatClockMinutes, parseTimeToMinutes } from "@/lib/agenda";

export function formatEventDate(date: string, style: "long" | "short" = "long"): string {
  try {
    return format(parseISO(date), style === "long" ? "EEEE, MMMM d, yyyy" : "EEE, MMM d, yyyy");
  } catch {
    return date;
  }
}

export function formatEventTime(time: string | null | undefined): string | null {
  const minutes = parseTimeToMinutes(time);
  return minutes === null ? time ?? null : formatClockMinutes(minutes);
}

/** Prefer a stored address; fall back to the event name when no address is set. */
export function formatEventPlace(event: {
  title?: string | null;
  location?: string | null;
}): string | null {
  const location = event.location?.trim();
  if (location) return location;
  const title = event.title?.trim();
  return title || null;
}

/** "12:00 PM – 4:30 PM ET", or a start-only fallback, or null. */
export function formatEventTimeRange(
  startTime: string | null | undefined,
  endTime: string | null | undefined,
  zoneLabel = "ET"
): string | null {
  const startLabel = formatEventTime(startTime);
  const endLabel = formatEventTime(endTime);
  const zone = zoneLabel ? ` ${zoneLabel}` : "";
  if (startLabel && endLabel) return `${startLabel} – ${endLabel}${zone}`;
  if (startLabel) return `Starts ${startLabel}${zone}`;
  if (endLabel) return `Ends ${endLabel}${zone}`;
  return null;
}
