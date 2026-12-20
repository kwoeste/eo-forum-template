import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getMemberForAuth } from "@/lib/members-query";
import {
  getAgendaTemplate,
  saveAgendaTemplate,
  getAgendaForEvent,
  saveAgendaForEvent,
  getUpcomingForumMeetings,
} from "@/lib/agenda-data";
import { isUuid } from "@/lib/api-validation";
import { AgendaSection, DEFAULT_AGENDA_SECTIONS } from "@/lib/agenda";

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("eventId");
    const templateKey = searchParams.get("template") ?? "default";

    if (eventId) {
      if (!isUuid(eventId)) {
        return NextResponse.json({ error: "Invalid eventId" }, { status: 400 });
      }
      const agenda = await getAgendaForEvent(eventId);
      if (!agenda) {
        const template = await getAgendaTemplate(templateKey);
        return NextResponse.json({
          eventId,
          sections: template.sections,
          attendeeIds: null,
          checkedItemIds: [],
          isTemplate: true,
        });
      }
      return NextResponse.json({ ...agenda, isTemplate: false });
    }

    const template = await getAgendaTemplate(templateKey);
    return NextResponse.json(template);
  } catch (error) {
    console.error("Failed to fetch agenda:", error);
    return NextResponse.json(
      { error: "Failed to fetch agenda" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const member = await getMemberForAuth(userId);
    if (!member?.isAdmin) {
      return NextResponse.json(
        { error: "Only admins can update agendas" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { eventId, templateKey, name, sections, attendeeIds, checkedItemIds } = body;

    if (eventId) {
      if (!isUuid(eventId)) {
        return NextResponse.json({ error: "Invalid eventId" }, { status: 400 });
      }
      await saveAgendaForEvent({
        eventId,
        sections: sections as AgendaSection[] | null,
        attendeeIds: attendeeIds as string[] | null,
        checkedItemIds: checkedItemIds as string[],
        updatedBy: member.id,
      });
      return NextResponse.json({ success: true });
    }

    if (templateKey) {
      if (!Array.isArray(sections)) {
        return NextResponse.json({ error: "sections required" }, { status: 400 });
      }
      await saveAgendaTemplate(
        templateKey,
        name ?? "Custom Agenda",
        sections as AgendaSection[],
        member.id
      );
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { error: "eventId or templateKey required" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Failed to update agenda:", error);
    return NextResponse.json(
      { error: "Failed to update agenda" },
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

    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");

    if (action === "reset-to-default") {
      const member = await getMemberForAuth(userId);
      if (!member?.isAdmin) {
        return NextResponse.json({ error: "Only admins can reset" }, { status: 403 });
      }
      await saveAgendaTemplate("default", "Default EO Meeting Agenda (4 hours)", DEFAULT_AGENDA_SECTIONS, member.id);
      return NextResponse.json({ success: true });
    }

    if (action === "upcoming-meetings") {
      const meetings = await getUpcomingForumMeetings(12);
      return NextResponse.json({ meetings });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error("Failed to process agenda action:", error);
    return NextResponse.json(
      { error: "Failed to process action" },
      { status: 500 }
    );
  }
}
