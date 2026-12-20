"use client";

import { useState, useEffect } from "react";
import {
  DEFAULT_AGENDA_SECTIONS,
  AgendaSection,
  buildSchedule,
  formatClockMinutes,
  formatDurationMinutes,
  newSectionId,
} from "@/lib/agenda";
import Link from "next/link";

export function AgendaClient() {
  const [sections, setSections] = useState<AgendaSection[]>(DEFAULT_AGENDA_SECTIONS);
  const [startTime, setStartTime] = useState("12:00");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/agenda");
        if (res.ok) {
          const data = await res.json();
          if (data.sections) {
            setSections(data.sections);
          }
        }
        const memberRes = await fetch("/api/profile/check");
        if (memberRes.ok) {
          const memberData = await memberRes.json();
          setIsAdmin(memberData.isAdmin === true);
        }
      } catch (err) {
        console.error("Failed to load agenda:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const totalMinutes = sections.reduce((sum, s) => sum + s.minutes, 0);
  const schedule = buildSchedule(sections, startTime, 10);

  const handleSectionChange = (index: number, field: keyof AgendaSection, value: string | number) => {
    const updated = [...sections];
    updated[index] = { ...updated[index], [field]: value };
    setSections(updated);
  };

  const handleAddSection = () => {
    setSections([
      ...sections,
      { id: newSectionId(), title: "New Section", block: "IQ", kind: "standard", minutes: 10 },
    ]);
  };

  const handleRemoveSection = (index: number) => {
    setSections(sections.filter((_, i) => i !== index));
  };

  const handleMoveSection = (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === sections.length - 1)
    ) {
      return;
    }
    const updated = [...sections];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
    setSections(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/agenda", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateKey: "default", name: "Default EO Meeting Agenda", sections }),
      });
      if (res.ok) {
        alert("Agenda saved");
        setEditMode(false);
      } else {
        alert("Failed to save agenda");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to save agenda");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm("Reset to the default EO agenda? This will overwrite your customizations.")) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/agenda?action=reset-to-default", { method: "POST" });
      if (res.ok) {
        setSections(DEFAULT_AGENDA_SECTIONS);
        setEditMode(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="card p-8 text-center text-stone-500">
        Loading agenda...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="p-4 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-stone-900">Forum Meeting Agenda</h2>
            <p className="text-sm text-stone-500 mt-1">
              {formatDurationMinutes(totalMinutes)} total
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div>
              <label className="block text-xs text-stone-500 mb-1">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="text-sm"
              />
            </div>
            {isAdmin && (
              <button
                onClick={() => setEditMode(!editMode)}
                className="btn btn-ghost text-sm"
              >
                {editMode ? "Cancel" : "Edit"}
              </button>
            )}
          </div>
        </div>

        <div className="divide-y divide-stone-100">
          {schedule.items.map((item, i) => (
            <div key={item.section.id} className="p-4 flex items-start gap-4">
              <div className="w-24 text-sm text-stone-500 font-mono">
                {item.startClock !== null && formatClockMinutes(item.startClock)}
                {item.endClock !== null && item.endClock !== item.startClock && (
                  <span className="text-stone-400"> – {formatClockMinutes(item.endClock)}</span>
                )}
              </div>
              <div className="flex-1">
                {editMode ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={sections[i].title}
                      onChange={(e) => handleSectionChange(i, "title", e.target.value)}
                      className="w-full font-medium"
                    />
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={180}
                          value={sections[i].minutes}
                          onChange={(e) => handleSectionChange(i, "minutes", Number(e.target.value))}
                          className="w-20"
                        />
                        <span className="text-sm text-stone-500">minutes</span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleMoveSection(i, "up")}
                          disabled={i === 0}
                          className="px-2 py-1 text-xs rounded bg-stone-100 hover:bg-stone-200 disabled:opacity-50"
                        >
                          ↑
                        </button>
                        <button
                          onClick={() => handleMoveSection(i, "down")}
                          disabled={i === sections.length - 1}
                          className="px-2 py-1 text-xs rounded bg-stone-100 hover:bg-stone-200 disabled:opacity-50"
                        >
                          ↓
                        </button>
                        <button
                          onClick={() => handleRemoveSection(i)}
                          className="px-2 py-1 text-xs rounded bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={sections[i].notes ?? ""}
                      onChange={(e) => handleSectionChange(i, "notes", e.target.value)}
                      placeholder="Notes (optional)"
                      className="w-full text-sm"
                    />
                  </div>
                ) : (
                  <>
                    <div className="font-medium text-stone-900">{item.section.title}</div>
                    {item.section.notes && (
                      <div className="text-sm text-stone-500 mt-1">{item.section.notes}</div>
                    )}
                    <div className="text-xs text-stone-400 mt-1">{item.durationMinutes} min</div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {editMode && (
          <div className="p-4 border-t border-stone-200 flex items-center justify-between">
            <button onClick={handleAddSection} className="btn btn-ghost text-sm">
              + Add Section
            </button>
            <div className="flex gap-2">
              <button onClick={handleReset} className="btn btn-ghost text-sm">
                Reset to Default
              </button>
              <button onClick={handleSave} disabled={saving} className="btn btn-primary">
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-center">
        <Link href="/timer" className="btn btn-accent">
          Start Meeting Timer →
        </Link>
      </div>

      <div className="bg-stone-50 rounded-lg p-4 text-sm text-stone-600">
        <strong>EO Practice:</strong> Use the agenda to structure your forum meeting. 
        The default 4-hour agenda includes time for personal updates, business updates, 
        a Deep Dive, and Parking Lot discussion. Adjust section times to fit your forum&apos;s needs.
      </div>
    </div>
  );
}
