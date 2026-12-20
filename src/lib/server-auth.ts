import { auth, currentUser } from "@clerk/nextjs/server";
import { getMemberForAuth } from "@/lib/members-query";
import { isSiteAdminEmail } from "@/lib/admin";
import { verifiedPrimaryEmail } from "@/lib/member-allowlist";

/** Roles allowed to edit agendas, the Deep Dive schedule, and save timer summaries. */
export const MEETING_RUNNER_ROLES = [
  "Moderator",
  "Timekeeper",
  "Parking Lot Manager / Moderator-elect",
];

export interface CurrentMemberContext {
  userId: string;
  email: string | null;
  member: Awaited<ReturnType<typeof getMemberForAuth>>;
  isAdmin: boolean;
  canRunMeeting: boolean;
}

export type AuthMember = NonNullable<Awaited<ReturnType<typeof getMemberForAuth>>>;

/**
 * The one way API routes and server pages should find the signed-in member.
 * Looks up by Clerk user id, then falls back to the verified primary email
 * (allowlisted, existing members only) and re-links the new Clerk id.
 */
export async function getMemberForClerkUser(userId: string): Promise<AuthMember | null> {
  return getMemberForAuth(userId, async () => verifiedPrimaryEmail(await currentUser()));
}

/** Current Clerk user id plus their member row (or null). */
export async function getAuthenticatedMember(): Promise<{
  userId: string | null;
  member: AuthMember | null;
}> {
  const { userId } = await auth();
  if (!userId) return { userId: null, member: null };
  return { userId, member: await getMemberForClerkUser(userId) };
}

export async function getCurrentMemberContext(): Promise<CurrentMemberContext | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress?.toLowerCase() ?? null;

  let member: CurrentMemberContext["member"] = null;
  if (process.env.DATABASE_URL) {
    try {
      member = await getMemberForAuth(userId, verifiedPrimaryEmail(user));
    } catch (error) {
      console.error("Failed to load current member", error);
    }
  }

  const isAdmin = isSiteAdminEmail(email) || member?.isAdmin === true;
  const canRunMeeting =
    isAdmin || (member ? MEETING_RUNNER_ROLES.includes(member.role) : false);

  return { userId, email, member, isAdmin, canRunMeeting };
}
