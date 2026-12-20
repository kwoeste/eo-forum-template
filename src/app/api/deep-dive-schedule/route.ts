import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getMemberForAuth } from "@/lib/members-query";
import {
  getDeepDiveSchedule,
  getDeepDiveRotation,
  assignDeepDivePresenter,
} from "@/lib/deep-dive-data";
import { isUuid } from "@/lib/api-validation";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [schedule, rotation] = await Promise.all([
      getDeepDiveSchedule(12),
      getDeepDiveRotation(),
    ]);

    return NextResponse.json({ schedule, rotation });
  } catch (error) {
    console.error("Failed to fetch deep dive schedule:", error);
    return NextResponse.json(
      { error: "Failed to fetch deep dive schedule" },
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
    if (!member?.isAdmin) {
      return NextResponse.json(
        { error: "Only admins can assign presenters" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { eventId, presenterId, topic } = body;

    if (!eventId || !isUuid(eventId)) {
      return NextResponse.json({ error: "Invalid eventId" }, { status: 400 });
    }
    if (presenterId && !isUuid(presenterId)) {
      return NextResponse.json({ error: "Invalid presenterId" }, { status: 400 });
    }

    await assignDeepDivePresenter(eventId, presenterId || null, topic);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to assign deep dive presenter:", error);
    return NextResponse.json(
      { error: "Failed to assign presenter" },
      { status: 500 }
    );
  }
}
