import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { meetingTimerSummaries, calendarEvents } from "@/db/schema";
import { SectionSummary } from "@/lib/meeting-timer";

export interface TimerSummary {
  id: string;
  eventId: string | null;
  eventTitle: string | null;
  startedAt: Date | null;
  endedAt: Date | null;
  plannedSeconds: number;
  actualSeconds: number;
  sections: SectionSummary[];
  recordedBy: string | null;
  createdAt: Date;
}

/**
 * Save a meeting timer summary after a meeting ends.
 */
export async function saveTimerSummary(opts: {
  eventId?: string | null;
  startedAt?: Date | null;
  endedAt?: Date | null;
  plannedSeconds: number;
  actualSeconds: number;
  sections: SectionSummary[];
  recordedBy?: string | null;
}): Promise<string> {
  const result = await db
    .insert(meetingTimerSummaries)
    .values({
      eventId: opts.eventId ?? null,
      startedAt: opts.startedAt ?? null,
      endedAt: opts.endedAt ?? null,
      plannedSeconds: opts.plannedSeconds,
      actualSeconds: opts.actualSeconds,
      sections: opts.sections as unknown as Record<string, unknown>[],
      recordedBy: opts.recordedBy ?? null,
    })
    .returning({ id: meetingTimerSummaries.id });

  return result[0].id;
}

/**
 * Fetch recent timer summaries.
 */
export async function getTimerSummaries(limit = 20): Promise<TimerSummary[]> {
  const rows = await db
    .select({
      id: meetingTimerSummaries.id,
      eventId: meetingTimerSummaries.eventId,
      eventTitle: calendarEvents.title,
      startedAt: meetingTimerSummaries.startedAt,
      endedAt: meetingTimerSummaries.endedAt,
      plannedSeconds: meetingTimerSummaries.plannedSeconds,
      actualSeconds: meetingTimerSummaries.actualSeconds,
      sections: meetingTimerSummaries.sections,
      recordedBy: meetingTimerSummaries.recordedBy,
      createdAt: meetingTimerSummaries.createdAt,
    })
    .from(meetingTimerSummaries)
    .leftJoin(calendarEvents, eq(calendarEvents.id, meetingTimerSummaries.eventId))
    .orderBy(desc(meetingTimerSummaries.createdAt))
    .limit(limit);

  return rows.map((r) => ({
    id: r.id,
    eventId: r.eventId,
    eventTitle: r.eventTitle,
    startedAt: r.startedAt,
    endedAt: r.endedAt,
    plannedSeconds: r.plannedSeconds,
    actualSeconds: r.actualSeconds,
    sections: r.sections as SectionSummary[],
    recordedBy: r.recordedBy,
    createdAt: r.createdAt,
  }));
}

/**
 * Get a single timer summary by ID.
 */
export async function getTimerSummary(id: string): Promise<TimerSummary | null> {
  const rows = await db
    .select({
      id: meetingTimerSummaries.id,
      eventId: meetingTimerSummaries.eventId,
      eventTitle: calendarEvents.title,
      startedAt: meetingTimerSummaries.startedAt,
      endedAt: meetingTimerSummaries.endedAt,
      plannedSeconds: meetingTimerSummaries.plannedSeconds,
      actualSeconds: meetingTimerSummaries.actualSeconds,
      sections: meetingTimerSummaries.sections,
      recordedBy: meetingTimerSummaries.recordedBy,
      createdAt: meetingTimerSummaries.createdAt,
    })
    .from(meetingTimerSummaries)
    .leftJoin(calendarEvents, eq(calendarEvents.id, meetingTimerSummaries.eventId))
    .where(eq(meetingTimerSummaries.id, id))
    .limit(1);

  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: r.id,
    eventId: r.eventId,
    eventTitle: r.eventTitle,
    startedAt: r.startedAt,
    endedAt: r.endedAt,
    plannedSeconds: r.plannedSeconds,
    actualSeconds: r.actualSeconds,
    sections: r.sections as SectionSummary[],
    recordedBy: r.recordedBy,
    createdAt: r.createdAt,
  };
}
