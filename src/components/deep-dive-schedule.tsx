"use client";

import { useState, useEffect } from "react";
import { formatEventDate } from "@/lib/format-event";

interface ScheduledDeepDive {
  id: string;
  eventId: string;
  eventDate: string;
  eventTitle: string;
  presenterId: string | null;
  presenterName: string | null;
  topic: string | null;
}

interface RotationMember {
  memberId: string;
  memberName: string;
  lastPresented: string | null;
}

interface DeepDiveScheduleProps {
  canEdit: boolean;
}

export function DeepDiveSchedule({ canEdit }: DeepDiveScheduleProps) {
  const [schedule, setSchedule] = useState<ScheduledDeepDive[]>([]);
  const [rotation, setRotation] = useState<RotationMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [selectedPresenter, setSelectedPresenter] = useState<string>("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/deep-dive-schedule");
      if (res.ok) {
        const data = await res.json();
        setSchedule(data.schedule ?? []);
        setRotation(data.rotation ?? []);
      }
    } catch (err) {
      console.error("Failed to fetch deep dive schedule:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (eventId: string) => {
    if (!selectedPresenter) return;
    setSaving(true);
    try {
      const res = await fetch("/api/deep-dive-schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, presenterId: selectedPresenter }),
      });
      if (res.ok) {
        await fetchData();
        setEditing(null);
        setSelectedPresenter("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="card p-4 text-center text-stone-500">
        Loading schedule...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="p-4 border-b border-stone-200">
          <h2 className="font-semibold text-stone-900">Deep Dive Schedule</h2>
          <p className="text-sm text-stone-500 mt-1">
            Upcoming forum meetings and assigned presenters
          </p>
        </div>

        {schedule.length === 0 ? (
          <div className="p-8 text-center text-stone-500">
            No upcoming forum meetings scheduled.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {schedule.map((item) => (
              <div key={item.eventId} className="p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium text-stone-900">
                    {formatEventDate(item.eventDate)}
                  </div>
                  <div className="text-sm text-stone-500">{item.eventTitle}</div>
                </div>
                <div className="flex items-center gap-4">
                  {editing === item.eventId ? (
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedPresenter}
                        onChange={(e) => setSelectedPresenter(e.target.value)}
                        className="text-sm"
                      >
                        <option value="">Select presenter...</option>
                        {rotation.map((m) => (
                          <option key={m.memberId} value={m.memberId}>
                            {m.memberName}
                            {m.lastPresented && ` (last: ${formatEventDate(m.lastPresented)})`}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleAssign(item.eventId)}
                        disabled={!selectedPresenter || saving}
                        className="btn btn-primary text-sm"
                      >
                        {saving ? "..." : "Save"}
                      </button>
                      <button
                        onClick={() => { setEditing(null); setSelectedPresenter(""); }}
                        className="btn btn-ghost text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      {item.presenterName ? (
                        <span className="badge badge-accent">{item.presenterName}</span>
                      ) : (
                        <span className="text-sm text-stone-400">Not assigned</span>
                      )}
                      {canEdit && (
                        <button
                          onClick={() => {
                            setEditing(item.eventId);
                            setSelectedPresenter(item.presenterId ?? "");
                          }}
                          className="text-sm text-stone-500 hover:text-stone-700"
                        >
                          Edit
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <div className="p-4 border-b border-stone-200">
          <h2 className="font-semibold text-stone-900">Rotation Order</h2>
          <p className="text-sm text-stone-500 mt-1">
            Members sorted by when they last presented (oldest first)
          </p>
        </div>
        <div className="divide-y divide-stone-100">
          {rotation.map((m, i) => (
            <div key={m.memberId} className="p-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-stone-100 text-stone-500 text-xs flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="text-sm font-medium">{m.memberName}</span>
              </div>
              <span className="text-xs text-stone-400">
                {m.lastPresented ? formatEventDate(m.lastPresented) : "Never"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
