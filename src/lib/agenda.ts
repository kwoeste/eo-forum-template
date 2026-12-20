/**
 * Pure agenda + schedule math. No imports so it can be unit-tested with
 * plain `node --test` (see tests/).
 */

export type AgendaBlock = "EQ" | "IQ";

/**
 * - standard: fixed-length section
 * - per-member: `minutes` is per attending member (e.g. 5% Reflections)
 * - deep-dive: shows the scheduled presenter
 * - break: fixed-length break
 * - topics: shows open Round Table / Parking Lot items as a checklist
 */
export type AgendaSectionKind = "standard" | "per-member" | "deep-dive" | "break" | "topics";

export interface AgendaSection {
  id: string;
  title: string;
  block: AgendaBlock;
  kind: AgendaSectionKind;
  /** Minutes for the whole section, or per member when kind === "per-member". */
  minutes: number;
  notes?: string;
}

export const SECTION_KINDS: { value: AgendaSectionKind; label: string }[] = [
  { value: "standard", label: "Standard" },
  { value: "per-member", label: "Per member" },
  { value: "deep-dive", label: "Deep Dive" },
  { value: "break", label: "Break" },
  { value: "topics", label: "Topics checklist" },
];

export const DEFAULT_AGENDA_SECTIONS: AgendaSection[] = [
  { id: "opening", title: "Opening / check-in", block: "EQ", kind: "standard", minutes: 10 },
  {
    id: "clearing-round",
    title: "Clearing round",
    block: "EQ",
    kind: "standard",
    minutes: 5,
    notes: "Optional, 3-5 min. Clear anything between members before the work starts. Remove or shorten it if the forum doesn't need it.",
  },
  { id: "five-percent", title: "5% Reflections", block: "EQ", kind: "per-member", minutes: 7 },
  { id: "deep-dive", title: "Deep Dive", block: "EQ", kind: "deep-dive", minutes: 45 },
  { id: "break", title: "Break", block: "EQ", kind: "break", minutes: 10 },
  { id: "round-table", title: "Open Coaching / Round Table topics", block: "IQ", kind: "topics", minutes: 90 },
  { id: "rapid-fire", title: "Rapid Fire", block: "IQ", kind: "standard", minutes: 20 },
  { id: "closing", title: "Closing", block: "IQ", kind: "standard", minutes: 10 },
];

const KINDS = new Set<AgendaSectionKind>(["standard", "per-member", "deep-dive", "break", "topics"]);
const MAX_SECTIONS = 40;
const MAX_MINUTES = 600;

export function cloneSections(sections: AgendaSection[]): AgendaSection[] {
  return sections.map((section) => ({ ...section }));
}

/** Validate and normalize untrusted section data. Returns null if invalid. */
export function sanitizeSections(input: unknown): AgendaSection[] | null {
  if (!Array.isArray(input) || input.length > MAX_SECTIONS) return null;
  const seen = new Set<string>();
  const result: AgendaSection[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== "object") return null;
    const item = raw as Record<string, unknown>;
    const id = typeof item.id === "string" ? item.id.trim().slice(0, 64) : "";
    const title = typeof item.title === "string" ? item.title.trim().slice(0, 120) : "";
    const block = item.block === "IQ" ? "IQ" : item.block === "EQ" ? "EQ" : null;
    const kind = typeof item.kind === "string" && KINDS.has(item.kind as AgendaSectionKind)
      ? (item.kind as AgendaSectionKind)
      : null;
    const minutes = typeof item.minutes === "number" ? Math.round(item.minutes) : NaN;
    if (!id || seen.has(id) || !title || !block || !kind) return null;
    if (!Number.isFinite(minutes) || minutes < 0 || minutes > MAX_MINUTES) return null;
    seen.add(id);
    const section: AgendaSection = { id, title, block, kind, minutes };
    if (typeof item.notes === "string" && item.notes.trim()) {
      section.notes = item.notes.trim().slice(0, 1000);
    }
    result.push(section);
  }
  return result;
}

/** Total minutes a section takes given the number of attending members. */
export function sectionDurationMinutes(section: AgendaSection, attendeeCount: number): number {
  if (section.kind === "per-member") {
    return section.minutes * Math.max(0, attendeeCount);
  }
  return section.minutes;
}

/** Parse "13:05", "1:05 PM", "1:05pm" to minutes after midnight. */
export function parseTimeToMinutes(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]\.?m\.?)?$/i);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3]?.toLowerCase().replace(/\./g, "");
  if (minutes > 59) return null;
  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (meridiem === "pm" && hours !== 12) hours += 12;
    if (meridiem === "am" && hours === 12) hours = 0;
  } else if (hours > 23) {
    return null;
  }
  return hours * 60 + minutes;
}

/** Format minutes after midnight as "1:05 PM" (wraps past midnight). */
export function formatClockMinutes(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  const suffix = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

/** Format a minute count as "1h 54m" / "45m". */
export function formatDurationMinutes(minutes: number): string {
  const rounded = Math.round(minutes);
  const sign = rounded < 0 ? "-" : "";
  const abs = Math.abs(rounded);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  if (h === 0) return `${sign}${m}m`;
  if (m === 0) return `${sign}${h}h`;
  return `${sign}${h}h ${m}m`;
}


/** Minutes between two clock times. Wraps overnight; null if either time is missing. */
export function meetingWindowMinutes(
  startTime: string | null | undefined,
  endTime: string | null | undefined
): number | null {
  const start = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);
  if (start === null || end === null) return null;
  const duration = end - start;
  if (duration > 0) return duration;
  if (duration === 0) return 0;
  return duration + 1440;
}

export interface ScheduledSection {
  section: AgendaSection;
  index: number;
  durationMinutes: number;
  /** Minutes after meeting start. */
  offsetMinutes: number;
  /** Minutes after midnight, or null if the meeting has no start time. */
  startClock: number | null;
  endClock: number | null;
}

export interface AgendaSchedule {
  items: ScheduledSection[];
  totalMinutes: number;
  blockTotals: Record<AgendaBlock, number>;
  startClock: number | null;
  /** Agenda-computed end (start + section totals). */
  endClock: number | null;
  /** Event's scheduled end, if provided. */
  eventEndClock: number | null;
  /** Scheduled meeting length in minutes, if start and end are known. */
  windowMinutes: number | null;
  /** Minutes left in the scheduled window after the agenda sections. */
  unplannedMinutes: number;
  /** Minutes the agenda runs past the scheduled window. */
  overtimeMinutes: number;
}

export function buildSchedule(
  sections: AgendaSection[],
  startTime: string | null | undefined,
  attendeeCount: number,
  endTime?: string | null
): AgendaSchedule {
  const startClock = parseTimeToMinutes(startTime);
  const eventEndClock = parseTimeToMinutes(endTime);
  const windowMinutes = meetingWindowMinutes(startTime, endTime);
  let offset = 0;
  const blockTotals: Record<AgendaBlock, number> = { EQ: 0, IQ: 0 };
  const items = sections.map((section, index) => {
    const durationMinutes = sectionDurationMinutes(section, attendeeCount);
    const item: ScheduledSection = {
      section,
      index,
      durationMinutes,
      offsetMinutes: offset,
      startClock: startClock === null ? null : startClock + offset,
      endClock: startClock === null ? null : startClock + offset + durationMinutes,
    };
    offset += durationMinutes;
    blockTotals[section.block] += durationMinutes;
    return item;
  });
  return {
    items,
    totalMinutes: offset,
    blockTotals,
    startClock,
    endClock: startClock === null ? null : startClock + offset,
    eventEndClock,
    windowMinutes,
    unplannedMinutes: windowMinutes === null ? 0 : Math.max(0, windowMinutes - offset),
    overtimeMinutes: windowMinutes === null ? 0 : Math.max(0, offset - windowMinutes),
  };
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) {
    return items;
  }
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/**
 * Assign presenters to meetings in order, rotating through members.
 * Existing assignments are kept; open slots continue the rotation after the
 * most recent assigned presenter, skipping anyone already presenting within
 * the last `members.length - 1` assigned slots when possible.
 */
export function rotatePresenters(
  slots: { eventId: string; presenterId: string | null }[],
  memberIds: string[]
): { eventId: string; presenterId: string | null }[] {
  if (memberIds.length === 0) return slots.map((slot) => ({ ...slot }));
  const result = slots.map((slot) => ({ ...slot }));
  const recent: string[] = [];
  let cursor = 0;
  for (const slot of result) {
    if (slot.presenterId && memberIds.includes(slot.presenterId)) {
      cursor = (memberIds.indexOf(slot.presenterId) + 1) % memberIds.length;
    } else {
      let pick = memberIds[cursor];
      for (let step = 0; step < memberIds.length; step += 1) {
        const candidate = memberIds[(cursor + step) % memberIds.length];
        if (!recent.includes(candidate)) {
          pick = candidate;
          break;
        }
      }
      slot.presenterId = pick;
      cursor = (memberIds.indexOf(pick) + 1) % memberIds.length;
    }
    recent.push(slot.presenterId!);
    if (recent.length > memberIds.length - 1) recent.shift();
  }
  return result;
}

export function newSectionId(): string {
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
