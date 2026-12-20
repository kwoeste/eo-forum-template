"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  TimerState,
  TimerSegment,
  buildSegments,
  quickSegment,
  createTimerState,
  start,
  pause,
  next,
  back,
  end,
  remainingMs,
  allottedMs,
  drainProgress,
  phaseFor,
  formatSeconds,
  summarize,
  segmentElapsedMs,
  MeetingSummary,
} from "@/lib/meeting-timer";
import {
  AlarmState,
  createAlarmState,
  syncAlarm,
  dismissAlarm,
  snoozeAlarm,
  alarmEpisodeKey,
  isAlarmRinging,
} from "@/lib/timer-alarm";
import { DEFAULT_AGENDA_SECTIONS } from "@/lib/agenda";

type TimerMode = "agenda" | "quick";

export function TimerClient() {
  const [mode, setMode] = useState<TimerMode>("agenda");
  const [quickMinutes, setQuickMinutes] = useState(5);

  const [state, setState] = useState<TimerState | null>(null);
  const [alarm, setAlarm] = useState<AlarmState>(createAlarmState);
  const [now, setNow] = useState(Date.now());
  const [showSummary, setShowSummary] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const updateDocument = useCallback((remaining: number, label: string, running: boolean) => {
    if (running) {
      const secs = Math.ceil(Math.abs(remaining) / 1000);
      const mins = Math.floor(secs / 60);
      const s = secs % 60;
      const sign = remaining < 0 ? "-" : "";
      document.title = `${sign}${mins}:${s.toString().padStart(2, "0")} · ${label}`;
    } else {
      document.title = "Meeting Timer";
    }
  }, []);

  useEffect(() => {
    if (!state || state.status === "idle" || state.status === "ended") {
      updateDocument(0, "", false);
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      const t = Date.now();
      setNow(t);

      const segment = state.segments[state.index];
      if (!segment) return;

      const remaining = remainingMs(state, t);
      updateDocument(remaining, segment.label, state.status === "running");

      const episodeKey = alarmEpisodeKey(state.mode, state.index, state.startedAt);
      const newAlarm = syncAlarm(alarm, {
        episodeKey,
        running: state.status === "running",
        inOvertime: remaining < 0,
        now: t,
      });
      if (newAlarm !== alarm) {
        setAlarm(newAlarm);
      }
    }, 250);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state, alarm, updateDocument]);

  useEffect(() => {
    const ringing = state ? isAlarmRinging(alarm, state.status === "running") : false;
    if (ringing && audioRef.current) {
      audioRef.current.loop = true;
      audioRef.current.play().catch(() => {
        // Audio may not exist or autoplay may be blocked
      });
    } else if (!ringing && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [alarm, state]);

  const handleStart = () => {
    let segments: TimerSegment[];
    if (mode === "quick") {
      segments = [quickSegment(quickMinutes * 60)];
    } else {
      segments = buildSegments(DEFAULT_AGENDA_SECTIONS, [], null);
    }

    const initial = createTimerState(segments, mode);
    setState(start(initial, Date.now()));
    setAlarm(createAlarmState());
    setShowSummary(false);
  };

  const handlePause = () => {
    if (!state) return;
    setState(pause(state, Date.now()));
  };

  const handleResume = () => {
    if (!state) return;
    setState(start(state, Date.now()));
  };

  const handleNext = () => {
    if (!state) return;
    setState(next(state, Date.now()));
    setAlarm(createAlarmState());
  };

  const handleBack = () => {
    if (!state) return;
    setState(back(state, Date.now()));
    setAlarm(createAlarmState());
  };

  const handleEnd = () => {
    if (!state) return;
    setState(end(state, Date.now()));
    setAlarm(createAlarmState());
    setShowSummary(true);
  };

  const handleDismiss = () => {
    setAlarm(dismissAlarm(alarm));
  };

  const handleSnooze = () => {
    setAlarm(snoozeAlarm(alarm, Date.now()));
  };

  const handleSaveSummary = async () => {
    if (!state) return;
    const summary = summarize(state, now);
    try {
      await fetch("/api/timer-summaries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plannedSeconds: summary.plannedSeconds,
          actualSeconds: summary.actualSeconds,
          sections: summary.sections,
        }),
      });
      alert("Summary saved");
    } catch (err) {
      console.error(err);
      alert("Failed to save summary");
    }
  };

  const segment = state?.segments[state.index];
  const remaining = state ? remainingMs(state, now) : 0;
  const allotted = state ? allottedMs(state, state.index) : 0;
  const progress = drainProgress(remaining, allotted);
  const phase = state && remaining !== undefined ? phaseFor(remaining, allotted) : "green";
  const isOvertime = remaining < 0;
  const ringing = state ? isAlarmRinging(alarm, state.status === "running") : false;

  if (!state || state.status === "idle") {
    return (
      <div className="space-y-6">
        <div className="card p-6">
          <h2 className="font-semibold text-stone-900 mb-4">Timer Mode</h2>
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setMode("agenda")}
              className={`px-4 py-2 rounded ${
                mode === "agenda"
                  ? "bg-stone-900 text-white"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              Agenda Mode
            </button>
            <button
              onClick={() => setMode("quick")}
              className={`px-4 py-2 rounded ${
                mode === "quick"
                  ? "bg-stone-900 text-white"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              Quick Timer
            </button>
          </div>

          {mode === "quick" && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Duration (minutes)
              </label>
              <input
                type="number"
                min={1}
                max={180}
                value={quickMinutes}
                onChange={(e) => setQuickMinutes(Number(e.target.value) || 5)}
                className="w-32"
              />
            </div>
          )}

          {mode === "agenda" && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-stone-700 mb-2">Agenda Sections</h3>
              <div className="space-y-1 text-sm text-stone-600">
                {DEFAULT_AGENDA_SECTIONS.map((s) => (
                  <div key={s.id} className="flex justify-between">
                    <span>{s.title}</span>
                    <span className="text-stone-400">{s.minutes}m</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button onClick={handleStart} className="btn btn-primary">
            Start Timer
          </button>
        </div>

        <audio ref={audioRef} src="/alarm.mp3" preload="auto" />
      </div>
    );
  }

  if (state.status === "ended" || showSummary) {
    const summary = summarize(state, now);
    return (
      <div className="space-y-6">
        <div className="card p-6">
          <h2 className="font-semibold text-stone-900 mb-4">Meeting Complete</h2>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <div className="text-sm text-stone-500">Planned</div>
              <div className="text-xl font-semibold">{formatSeconds(summary.plannedSeconds)}</div>
            </div>
            <div>
              <div className="text-sm text-stone-500">Actual</div>
              <div className={`text-xl font-semibold ${summary.actualSeconds > summary.plannedSeconds ? "text-red-600" : "text-green-600"}`}>
                {formatSeconds(summary.actualSeconds)}
              </div>
            </div>
          </div>

          <table className="timer-table w-full mb-6">
            <thead>
              <tr>
                <th className="text-left text-sm text-stone-500">Section</th>
                <th className="text-sm text-stone-500">Planned</th>
                <th className="text-sm text-stone-500">Actual</th>
                <th className="text-sm text-stone-500">Diff</th>
              </tr>
            </thead>
            <tbody>
              {summary.sections.map((s) => (
                <tr key={s.sectionId}>
                  <td className="text-sm">{s.title}</td>
                  <td className="text-sm text-stone-500">{formatSeconds(s.plannedSeconds)}</td>
                  <td className="text-sm">{formatSeconds(s.actualSeconds)}</td>
                  <td className={`text-sm ${s.actualSeconds > s.plannedSeconds ? "text-red-600" : "text-green-600"}`}>
                    {s.actualSeconds > s.plannedSeconds ? "+" : "-"}
                    {formatSeconds(Math.abs(s.actualSeconds - s.plannedSeconds))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex gap-4">
            <button onClick={handleSaveSummary} className="btn btn-primary">
              Save Summary
            </button>
            <button onClick={() => { setState(null); setShowSummary(false); }} className="btn btn-ghost">
              New Timer
            </button>
          </div>
        </div>

        <audio ref={audioRef} src="/alarm.mp3" preload="auto" />
      </div>
    );
  }

  const circumference = 2 * Math.PI * 90;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="space-y-6">
      {ringing && (
        <div className="card p-4 bg-red-50 border-red-200 flex items-center justify-between">
          <span className="font-medium text-red-800">Time&apos;s up for this section!</span>
          <div className="flex gap-2">
            <button onClick={handleSnooze} className="btn btn-ghost text-sm">
              Snooze 1m
            </button>
            <button onClick={handleDismiss} className="btn btn-primary text-sm">
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="card p-6">
        <div className="flex flex-col items-center mb-6">
          <div className="relative w-56 h-56 mb-4">
            <svg className="timer-ring w-full h-full" viewBox="0 0 200 200">
              <circle
                className="timer-ring-bg"
                cx="100"
                cy="100"
                r="90"
                fill="none"
                strokeWidth="8"
              />
              <circle
                className={`timer-ring-progress ${isOvertime ? "overtime" : "draining"}`}
                cx="100"
                cy="100"
                r="90"
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className={`timer-display text-4xl font-bold ${isOvertime ? "text-red-600" : ""}`}>
                {formatSeconds(Math.round(remaining / 1000))}
              </div>
              <div className="text-sm text-stone-500 mt-1">
                {segment?.label}
              </div>
            </div>
          </div>

          <div className="timer-controls">
            <button onClick={handleBack} disabled={state.index === 0} className="btn btn-ghost">
              ← Back
            </button>
            {state.status === "running" ? (
              <button onClick={handlePause} className="btn btn-primary">
                Pause
              </button>
            ) : (
              <button onClick={handleResume} className="btn btn-primary">
                Resume
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={state.index >= state.segments.length - 1}
              className="btn btn-ghost"
            >
              Next →
            </button>
            <button onClick={handleEnd} className="btn btn-accent">
              End Meeting
            </button>
          </div>
        </div>

        <div className="space-y-1">
          {state.segments.map((seg, i) => (
            <div
              key={seg.id}
              className={`timer-segment ${
                i === state.index ? "active" : ""
              } ${i < state.index ? "completed" : ""}`}
            >
              <div>
                <span className="font-medium">{seg.label}</span>
              </div>
              <div className="text-sm text-stone-500">
                {formatSeconds(seg.plannedSeconds)}
              </div>
            </div>
          ))}
        </div>
      </div>

      <audio ref={audioRef} src="/alarm.mp3" preload="auto" />
    </div>
  );
}
