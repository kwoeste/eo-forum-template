import { eq } from "drizzle-orm";
import { db } from "@/db";
import { agendaTemplates, eventAgendas, calendarEvents } from "@/db/schema";
import {
  AgendaSection,
  DEFAULT_AGENDA_SECTIONS,
  buildSchedule,
} from "@/lib/agenda";

export interface AgendaSectionsRow {
  key: string;
  sections: AgendaSection[];
}

export interface AgendaForEvent {
  eventId: string;
  sections: AgendaSection[];
  attendeeIds: string[] | null;
  checkedItemIds: string[];
}

/**
 * Fetch the agenda template by key. Returns the default hard-coded agenda
 * if the key is not found.
 */
export async function getAgendaTemplate(
  key = "default"
): Promise<AgendaSectionsRow> {
  const rows = await db
    .select({ key: agendaTemplates.key, sections: agendaTemplates.sections })
    .from(agendaTemplates)
    .where(eq(agendaTemplates.key, key))
    .limit(1);

  if (rows.length === 0) {
    return { key: "default", sections: DEFAULT_AGENDA_SECTIONS };
  }
  return {
    key: rows[0].key,
    sections: rows[0].sections as AgendaSection[],
  };
}

/**
 * Save an agenda template by key. Upserts the template row.
 */
export async function saveAgendaTemplate(
  key: string,
  name: string,
  sections: AgendaSection[],
  updatedBy?: string
): Promise<void> {
  const now = new Date();
  await db
    .insert(agendaTemplates)
    .values({
      key,
      name,
      sections: sections as unknown as Record<string, unknown>[],
      updatedBy: updatedBy ?? null,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: agendaTemplates.key,
      set: {
        name,
        sections: sections as unknown as Record<string, unknown>[],
        updatedBy: updatedBy ?? null,
        updatedAt: now,
      },
    });
}

/**
 * Fetch the meeting agenda for a given event, falling back to the default
 * template if no override exists.
 */
export async function getAgendaForEvent(
  eventId: string
): Promise<AgendaForEvent | null> {
  const rows = await db
    .select({
      id: eventAgendas.id,
      sections: eventAgendas.sections,
      attendeeIds: eventAgendas.attendeeIds,
      checkedItemIds: eventAgendas.checkedItemIds,
    })
    .from(eventAgendas)
    .where(eq(eventAgendas.eventId, eventId))
    .limit(1);

  if (rows.length === 0) {
    return null;
  }

  const row = rows[0];
  const sections = (row.sections ??
    (await getAgendaTemplate()).sections) as AgendaSection[];

  return {
    eventId,
    sections,
    attendeeIds: row.attendeeIds as string[] | null,
    checkedItemIds: (row.checkedItemIds as string[]) ?? [],
  };
}

/**
 * Save or update the per-event meeting agenda.
 */
export async function saveAgendaForEvent(opts: {
  eventId: string;
  sections?: AgendaSection[] | null;
  attendeeIds?: string[] | null;
  checkedItemIds?: string[];
  updatedBy?: string;
}): Promise<void> {
  const { eventId, sections, attendeeIds, checkedItemIds, updatedBy } = opts;
  const now = new Date();

  await db
    .insert(eventAgendas)
    .values({
      eventId,
      sections: sections
        ? (sections as unknown as Record<string, unknown>[])
        : null,
      attendeeIds: attendeeIds ? (attendeeIds as unknown as string[]) : null,
      checkedItemIds: checkedItemIds ?? [],
      updatedBy: updatedBy ?? null,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: eventAgendas.eventId,
      set: {
        ...(sections !== undefined
          ? { sections: sections as unknown as Record<string, unknown>[] | null }
          : {}),
        ...(attendeeIds !== undefined
          ? { attendeeIds: attendeeIds as unknown as string[] | null }
          : {}),
        ...(checkedItemIds !== undefined ? { checkedItemIds } : {}),
        updatedBy: updatedBy ?? null,
        updatedAt: now,
      },
    });
}

/**
 * Update the checkedItemIds for an event agenda. Creates the agenda row
 * if none exists.
 */
export async function setAgendaCheckedItems(
  eventId: string,
  checkedItemIds: string[],
  updatedBy?: string
): Promise<void> {
  await saveAgendaForEvent({ eventId, checkedItemIds, updatedBy });
}

/**
 * Build the full schedule for a meeting given its start time and agenda.
 * Thin wrapper around the pure `buildSchedule` function.
 */
export function buildMeetingSchedule(
  startTime: string,
  sections: AgendaSection[],
  attendeeCount = 10
) {
  return buildSchedule(sections, startTime, attendeeCount);
}

/**
 * Get the upcoming forum meetings (calendar events of type 'forum').
 */
export async function getUpcomingForumMeetings(limit = 12) {
  const today = new Date().toISOString().slice(0, 10);
  const rows = await db
    .select()
    .from(calendarEvents)
    .where(eq(calendarEvents.eventType, "forum"))
    .orderBy(calendarEvents.eventDate)
    .limit(limit + 50);

  return rows
    .filter((e) => e.eventDate >= today)
    .slice(0, limit);
}
