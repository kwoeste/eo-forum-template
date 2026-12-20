/**
 * Forum roles. Roles rotate yearly. The Parking Lot Manager is the
 * moderator-elect and becomes Moderator the following year.
 */

export interface ForumRoleDefinition {
  name: string;
  summary: string;
}

export const FORUM_ROLES: ForumRoleDefinition[] = [
  {
    name: "Moderator",
    summary:
      "Runs the meeting, keeps us on agenda and on protocol, and decides when a segment gets more time.",
  },
  {
    name: "Parking Lot Manager / Moderator-elect",
    summary:
      "Captures and curates Parking Lot items, brings them back for Round Table, and shadows the Moderator. Becomes Moderator next year.",
  },
  {
    name: "Timekeeper",
    summary:
      "Runs the meeting timer, gives time warnings, and flags overruns so the Moderator can decide on extensions.",
  },
  {
    name: "Treasurer",
    summary: "Tracks dues, fines, and forum spending, and reports the balance.",
  },
  {
    name: "Retreat Coordinator",
    summary: "Plans the annual retreat: dates, venue, lodging, logistics, and budget.",
  },
  {
    name: "Goal Tracker",
    summary: "Keeps everyone's 1-, 6-, and 12-month goals current and leads goal check-ins.",
  },
  {
    name: "Learning Czar",
    summary: "Brings learning content, speakers, and resources to the forum.",
  },
];

export const ROLE_NAMES = FORUM_ROLES.map((role) => role.name);

/** Roles that are no longer used. Kept so old data can be recognized. */
export const RETIRED_ROLES = ["Calendar Manager", "Social / Calendar Manager"];

export const ROLE_OPTIONS = [...ROLE_NAMES, "Member"];

const MAX_ROLE_LENGTH = 80;

export function normalizeRole(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_ROLE_LENGTH) return null;
  return trimmed;
}
