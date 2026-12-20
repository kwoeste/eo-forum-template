"use client";

import { useState, useEffect } from "react";
import { formatEventDate, formatEventTimeRange } from "@/lib/format-event";

interface Meeting {
  id: string;
  title: string;
  eventDate: string;
  startTime: string | null;
  endTime: string | null;
}

interface MeetingPickerProps {
  value: string | null;
  onChange: (meetingId: string | null, meeting: Meeting | null) => void;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
  className?: string;
}

export function MeetingPicker({
  value,
  onChange,
  disabled = false,
  label = "Forum Meeting",
  placeholder = "Select a meeting...",
  className = "",
}: MeetingPickerProps) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/calendar?type=forum&limit=12");
        if (!res.ok) throw new Error("Failed to fetch meetings");
        const data = await res.json();
        if (!cancelled) {
          setMeetings(data.events || []);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          console.error(err);
          setError("Could not load meetings");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value || null;
    const meeting = id ? meetings.find((m) => m.id === id) ?? null : null;
    onChange(id, meeting);
  };

  const selectedMeeting = value ? meetings.find((m) => m.id === value) : null;

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-stone-700 mb-1">
          {label}
        </label>
      )}
      <select
        value={value ?? ""}
        onChange={handleChange}
        disabled={disabled || loading}
        className="w-full"
      >
        <option value="">{loading ? "Loading..." : placeholder}</option>
        {meetings.map((m) => (
          <option key={m.id} value={m.id}>
            {formatEventDate(m.eventDate)}
            {m.startTime && ` · ${formatEventTimeRange(m.startTime, m.endTime)}`}
            {m.title && m.title !== "Forum Meeting" && ` — ${m.title}`}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
      {selectedMeeting && (
        <p className="text-xs text-stone-500 mt-1">
          {selectedMeeting.title} on {formatEventDate(selectedMeeting.eventDate)}
        </p>
      )}
    </div>
  );
}
