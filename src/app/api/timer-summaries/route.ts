import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getMemberForAuth } from "@/lib/members-query";
import {
  getTimerSummaries,
  saveTimerSummary,
} from "@/lib/timer-summaries-data";
import { isUuid } from "@/lib/api-validation";
import { SectionSummary } from "@/lib/meeting-timer";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const summaries = await getTimerSummaries(20);

    return NextResponse.json({ summaries });
  } catch (error) {
    console.error("Failed to fetch timer summaries:", error);
    return NextResponse.json(
      { error: "Failed to fetch timer summaries" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const member = await getMemberForAuth(userId);
    if (!member) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    const body = await request.json();
    const { eventId, startedAt, endedAt, plannedSeconds, actualSeconds, sections } = body;

    if (eventId && !isUuid(eventId)) {
      return NextResponse.json({ error: "Invalid eventId" }, { status: 400 });
    }
    if (typeof plannedSeconds !== "number" || typeof actualSeconds !== "number") {
      return NextResponse.json(
        { error: "plannedSeconds and actualSeconds are required" },
        { status: 400 }
      );
    }
    if (!Array.isArray(sections)) {
      return NextResponse.json({ error: "sections must be an array" }, { status: 400 });
    }

    const id = await saveTimerSummary({
      eventId: eventId || null,
      startedAt: startedAt ? new Date(startedAt) : null,
      endedAt: endedAt ? new Date(endedAt) : null,
      plannedSeconds,
      actualSeconds,
      sections: sections as SectionSummary[],
      recordedBy: member.id,
    });

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("Failed to save timer summary:", error);
    return NextResponse.json(
      { error: "Failed to save timer summary" },
      { status: 500 }
    );
  }
}
