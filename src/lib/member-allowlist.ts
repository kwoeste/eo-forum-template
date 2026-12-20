/**
 * Emails allowed to use the site. Shared by middleware (sign-in gate) and the
 * member lookup that re-links a Clerk account to an existing member by email.
 *
 * Keep this file free of server/DB imports so middleware and tests can use it.
 *
 * In production, the allowlist comes from ALLOWED_MEMBER_EMAILS in the
 * environment. This static list is only a fallback for local development.
 */

import { allowedMemberEmails } from "@/site.config";

export function normalizeEmail(email: string | null | undefined): string | null {
  const trimmed = email?.trim().toLowerCase();
  return trimmed ? trimmed : null;
}

export function isAllowedMemberEmail(email: string | null | undefined): boolean {
  const normalized = normalizeEmail(email);
  const allowed = allowedMemberEmails();
  return normalized !== null && allowed.includes(normalized);
}

/** Minimal shape of a Clerk `User` that we need for email matching. */
export interface ClerkUserEmailInfo {
  primaryEmailAddressId?: string | null;
  primaryEmailAddress?: {
    id?: string;
    emailAddress: string;
    verification?: { status?: string | null } | null;
  } | null;
  emailAddresses?: Array<{
    id?: string;
    emailAddress: string;
    verification?: { status?: string | null } | null;
  }>;
}

/**
 * Returns the user's primary email (lowercased) only if Clerk marks it verified.
 * Secondary or unverified addresses are never used for matching.
 */
export function verifiedPrimaryEmail(
  user: ClerkUserEmailInfo | null | undefined
): string | null {
  if (!user) return null;
  const primary =
    user.primaryEmailAddress ??
    user.emailAddresses?.find((e) => e.id && e.id === user.primaryEmailAddressId) ??
    null;
  if (!primary) return null;
  if (primary.verification?.status !== "verified") return null;
  return normalizeEmail(primary.emailAddress);
}

/**
 * Decide whether a member found by email may be re-linked to the current
 * Clerk user id. Pure function so it can be unit tested.
 */
export function canRelinkMemberByEmail(params: {
  verifiedEmail: string | null;
  member: { email: string | null } | null | undefined;
}): boolean {
  const { verifiedEmail, member } = params;
  if (!verifiedEmail || !member) return false;
  if (!isAllowedMemberEmail(verifiedEmail)) return false;
  return normalizeEmail(member.email) === verifiedEmail;
}
