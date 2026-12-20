"use client";

import { useState } from "react";
import { FORUM_ROLES, normalizeRole } from "@/lib/roles";

interface RolesSectionProps {
  members: { id: string; name: string; role: string | null }[];
  canEdit: boolean;
  onRoleChange?: (memberId: string, role: string) => Promise<void>;
}

export function RolesSection({ members, canEdit, onRoleChange }: RolesSectionProps) {
  const [pendingUpdates, setPendingUpdates] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const handleRoleChange = async (memberId: string, newRole: string) => {
    if (!onRoleChange) return;

    const normalizedRole = normalizeRole(newRole);
    if (!normalizedRole) return;

    setPendingUpdates((prev) => new Set(prev).add(memberId));
    setError(null);

    try {
      await onRoleChange(memberId, normalizedRole);
    } catch (err) {
      setError("Failed to update role");
      console.error(err);
    } finally {
      setPendingUpdates((prev) => {
        const next = new Set(prev);
        next.delete(memberId);
        return next;
      });
    }
  };

  const membersWithRoles = FORUM_ROLES.map((role) => {
    const holder = members.find((m) => normalizeRole(m.role) === role.name);
    return { role, holder };
  });

  return (
    <div className="card">
      <div className="p-4 border-b border-stone-200">
        <h2 className="font-semibold text-stone-900">Forum Roles</h2>
        <p className="text-sm text-stone-500 mt-1">
          Rotating responsibilities that help the forum run smoothly
        </p>
      </div>

      {error && (
        <div className="px-4 py-2 bg-red-50 text-red-700 text-sm border-b border-red-100">
          {error}
        </div>
      )}

      <div className="divide-y divide-stone-100">
        {membersWithRoles.map(({ role, holder }) => (
          <div key={role.name} className="p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="font-medium text-stone-900">{role.name}</div>
                <div className="text-sm text-stone-500 mt-0.5">{role.summary}</div>
              </div>
              {canEdit ? (
                <select
                  value={holder?.id ?? ""}
                  onChange={(e) => {
                    if (e.target.value && holder?.id !== e.target.value) {
                      handleRoleChange(e.target.value, role.name);
                    }
                  }}
                  disabled={pendingUpdates.has(holder?.id ?? "")}
                  className="w-48 text-sm"
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-sm text-stone-700">
                  {holder?.name ?? <span className="text-stone-400">Unassigned</span>}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-stone-200 bg-stone-50 text-sm text-stone-600">
        <strong>EO Practice:</strong> Rotate roles regularly to give every member experience
        leading different aspects of forum operations.
      </div>
    </div>
  );
}

interface RoleBadgeProps {
  role: string | null | undefined;
  size?: "sm" | "md";
}

export function RoleBadge({ role, size = "sm" }: RoleBadgeProps) {
  const normalized = normalizeRole(role);
  if (!normalized) return null;

  const roleDef = FORUM_ROLES.find((r) => r.name === normalized);
  if (!roleDef) return null;

  const sizeClasses = size === "sm" ? "text-xs px-1.5 py-0.5" : "text-sm px-2 py-1";

  return (
    <span
      className={`inline-block rounded bg-amber-100 text-amber-800 font-medium ${sizeClasses}`}
    >
      {roleDef.name}
    </span>
  );
}
