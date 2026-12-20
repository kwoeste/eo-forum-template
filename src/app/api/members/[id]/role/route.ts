import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import { eq } from "drizzle-orm";
import { normalizeRole } from "@/lib/roles";
import { isUuid } from "@/lib/api-validation";
import { getMemberForAuth } from "@/lib/members-query";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!isUuid(id)) {
      return NextResponse.json({ error: "Invalid member id" }, { status: 400 });
    }

    const currentMember = await getMemberForAuth(userId);
    if (!currentMember?.isAdmin) {
      return NextResponse.json(
        { error: "Only admins can update roles" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { role } = body;

    const normalizedRole = normalizeRole(role);
    if (!normalizedRole) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const existing = await db
      .select({ id: members.id, role: members.role })
      .from(members)
      .where(eq(members.role, normalizedRole))
      .limit(1);

    if (existing.length > 0 && existing[0].id !== id) {
      await db
        .update(members)
        .set({ role: "Member", updatedAt: new Date() })
        .where(eq(members.id, existing[0].id));
    }

    const updated = await db
      .update(members)
      .set({ role: normalizedRole, updatedAt: new Date() })
      .where(eq(members.id, id))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error("Failed to update member role:", error);
    return NextResponse.json(
      { error: "Failed to update member role" },
      { status: 500 }
    );
  }
}
