import { eq, gte, sql, and } from "drizzle-orm";
import { db } from "@/db";
import {
  deepDiveSchedule,
  calendarEvents,
  members,
  deepDivePacks,
} from "@/db/schema";
import { memberDisplayName } from "@/lib/members-query";

export interface ScheduledDeepDive {
  id: string;
  eventId: string;
  eventDate: string;
  eventTitle: string;
  presenterId: string | null;
  presenterName: string | null;
  topic: string | null;
}

/**
 * Fetch the Deep Dive presenter schedule for upcoming forum meetings.
 * Returns one row per upcoming 'forum' event, joining the schedule row
 * (if any) and the presenter member.
 */
export async function getDeepDiveSchedule(limit = 12): Promise<ScheduledDeepDive[]> {
  const today = new Date().toISOString().slice(0, 10);

  const rows = await db
    .select({
      scheduleId: deepDiveSchedule.id,
      eventId: calendarEvents.id,
      eventDate: calendarEvents.eventDate,
      eventTitle: calendarEvents.title,
      presenterId: deepDiveSchedule.presenterId,
      presenterFirstName: members.firstName,
      presenterLastName: members.lastName,
      presenterName: members.name,
      presenterEmail: members.email,
      topic: deepDiveSchedule.topic,
    })
    .from(calendarEvents)
    .leftJoin(deepDiveSchedule, eq(deepDiveSchedule.eventId, calendarEvents.id))
    .leftJoin(members, eq(members.id, deepDiveSchedule.presenterId))
    .where(
      and(eq(calendarEvents.eventType, "forum"), gte(calendarEvents.eventDate, today))
    )
    .orderBy(calendarEvents.eventDate)
    .limit(limit);

  return rows.map((r) => ({
    id: r.scheduleId ?? r.eventId,
    eventId: r.eventId,
    eventDate: r.eventDate,
    eventTitle: r.eventTitle,
    presenterId: r.presenterId,
    presenterName: r.presenterId
      ? memberDisplayName({
          name: r.presenterName,
          firstName: r.presenterFirstName,
          lastName: r.presenterLastName,
          email: r.presenterEmail,
        })
      : null,
    topic: r.topic ?? null,
  }));
}

/**
 * Assign a presenter to a forum meeting's Deep Dive slot.
 * Creates or updates the deepDiveSchedule row for that event.
 */
export async function assignDeepDivePresenter(
  eventId: string,
  presenterId: string | null,
  topic?: string | null
): Promise<void> {
  const now = new Date();
  await db
    .insert(deepDiveSchedule)
    .values({
      eventId,
      presenterId,
      topic: topic ?? null,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: deepDiveSchedule.eventId,
      set: {
        presenterId,
        topic: topic ?? null,
        updatedAt: now,
      },
    });
}

/**
 * Get the rotation order: members sorted by how recently they presented,
 * oldest first. Members who have never presented come first.
 */
export async function getDeepDiveRotation(): Promise<
  { memberId: string; memberName: string; lastPresented: string | null }[]
> {
  const memberRows = await db
    .select({
      id: members.id,
      firstName: members.firstName,
      lastName: members.lastName,
      name: members.name,
      email: members.email,
    })
    .from(members)
    .orderBy(members.firstName, members.lastName);

  const lastPresentedMap = new Map<string, string>();

  const ddsRows = await db
    .select({
      presenterId: deepDiveSchedule.presenterId,
      eventDate: calendarEvents.eventDate,
    })
    .from(deepDiveSchedule)
    .innerJoin(calendarEvents, eq(calendarEvents.id, deepDiveSchedule.eventId))
    .where(sql`${deepDiveSchedule.presenterId} IS NOT NULL`);

  for (const r of ddsRows) {
    if (r.presenterId) {
      const existing = lastPresentedMap.get(r.presenterId);
      if (!existing || r.eventDate > existing) {
        lastPresentedMap.set(r.presenterId, r.eventDate);
      }
    }
  }

  const packsRows = await db
    .select({
      presenterId: deepDivePacks.presenterId,
      coachingDate: deepDivePacks.coachingDate,
    })
    .from(deepDivePacks);

  for (const r of packsRows) {
    if (r.coachingDate) {
      const existing = lastPresentedMap.get(r.presenterId);
      if (!existing || r.coachingDate > existing) {
        lastPresentedMap.set(r.presenterId, r.coachingDate);
      }
    }
  }

  const result = memberRows.map((m) => ({
    memberId: m.id,
    memberName: memberDisplayName(m),
    lastPresented: lastPresentedMap.get(m.id) ?? null,
  }));

  result.sort((a, b) => {
    if (!a.lastPresented && !b.lastPresented) return 0;
    if (!a.lastPresented) return -1;
    if (!b.lastPresented) return 1;
    return a.lastPresented.localeCompare(b.lastPresented);
  });

  return result;
}
