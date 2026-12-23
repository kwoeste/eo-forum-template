"use client";

import { useEffect, useMemo, useState } from "react";
import { DrainRing, formatClock } from "@/components/drain-ring";
import { PreviewChrome } from "@/components/preview-chrome";
import { trackEvent } from "@/lib/analytics";
import { SAMPLE_URL } from "@/lib/sample";

type ViewMode = "normal" | "table" | "alarm";

const ALLOTTED = 7 * 60;
const STARTING = 4 * 60 + 12;

export function TimerPreview() {
  const [view, setView] = useState<ViewMode>("normal");
  const [remaining, setRemaining] = useState(STARTING);
  const [alarmState, setAlarmState] = useState<"ringing" | "snoozed" | "dismissed">("ringing");
  const [snoozeLeft, setSnoozeLeft] = useState(60);

  useEffect(() => {
    trackEvent("timer_start");
  }, []);

  function selectView(next: ViewMode) {
    setView(next);
    if (next === "alarm") {
      setRemaining(-18);
      setAlarmState("ringing");
      setSnoozeLeft(60);
      return;
    }
    setRemaining(STARTING);
  }

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining((value) => {
        if (view === "alarm") return value - 1;
        if (value <= 0) return 0;
        return value - 1;
      });
      setSnoozeLeft((value) => {
        if (alarmState !== "snoozed") return value;
        if (value <= 1) {
          setAlarmState("ringing");
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [view, alarmState]);

  const overtime = view === "alarm" || remaining < 0;
  const progress = overtime ? 0 : remaining / ALLOTTED;
  const tone = overtime ? "#b91c1c" : remaining <= 60 ? "#dc2626" : remaining <= 90 ? "#f59e0b" : "#059669";
  const clock = formatClock(remaining);
  const dark = view !== "normal";
  const tabTitle = useMemo(() => `${clock} · 5% · Alex Rivera`, [clock]);

  useEffect(() => {
    const previous = document.title;
    document.title = `${tabTitle} · EO Forum Hub`;
    return () => {
      document.title = previous;
    };
  }, [tabTitle]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Timer preview modes">
        {(
          [
            ["normal", "Normal view"],
            ["table", "Table mode"],
            ["alarm", "Over-time alarm"],
          ] as [ViewMode, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={view === value}
            onClick={() => selectView(value)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              view === value ? "bg-stone-900 text-white" : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <PreviewChrome url={`${SAMPLE_URL}/timer`} dark={dark}>
        {view === "normal" ? (
          <div className="app-shell">
            <aside className="app-side">
              <p className="px-2 pb-3 text-sm font-semibold text-white">Summit Forum</p>
              {["Home", "Agenda", "Timer", "5%", "Goals"].map((item) => (
                <span key={item} className={`app-nav-item ${item === "Timer" ? "active" : ""}`}>
                  {item}
                </span>
              ))}
            </aside>
            <div className="app-main">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-stone-900 px-2.5 py-1 text-xs font-medium text-white">Agenda mode</span>
                <span className="rounded-md border border-stone-200 px-2.5 py-1 text-xs text-stone-600">Quick timer</span>
                <span className="ml-auto rounded-md bg-amber-700 px-2.5 py-1 text-xs font-medium text-white">Table mode</span>
              </div>
              <p className="mb-3 text-xs text-stone-500">Thu, Jan 15 · 7 attending · 5% Reflections</p>
              <div className="mini-card px-4 py-6 text-center">
                <p className="text-[11px] uppercase tracking-wider text-stone-500">EQ · Step 3 of 8</p>
                <p className="mt-1 text-lg font-semibold text-stone-900">Alex Rivera</p>
                <p className="text-sm text-stone-500">5% Reflections</p>
                <div className="mt-4 flex justify-center text-stone-900">
                  <DrainRing progress={progress} tone={tone} size={168}>
                    <p className="text-4xl font-semibold tabular-nums tracking-tight">{clock}</p>
                  </DrainRing>
                </div>
                <p className="mt-2 text-sm font-medium text-emerald-700">On time</p>
                <p className="mt-1 text-xs text-stone-500">Next: Jordan Lee</p>
                <div className="mx-auto mt-4 h-2 max-w-xs overflow-hidden rounded-full bg-stone-200">
                  <div className="h-full bg-emerald-500 transition-[width] duration-500" style={{ width: `${progress * 100}%` }} />
                </div>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <span className="rounded-md border border-stone-300 px-3 py-1.5 text-xs">← Back</span>
                  <span className="rounded-md bg-stone-900 px-4 py-1.5 text-xs font-medium text-white">Pause</span>
                  <span className="rounded-md border border-stone-300 px-3 py-1.5 text-xs">Next →</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative min-h-[460px] bg-black px-4 py-5 text-white sm:px-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/70">EQ · Step 3 of 8</p>
                <p className="text-xl font-semibold sm:text-2xl">Alex Rivera</p>
                <p className="text-sm text-white/70">5% Reflections</p>
              </div>
              <span className="rounded-md bg-white/10 px-2.5 py-1 text-xs">Exit</span>
            </div>
            <div className="flex flex-col items-center py-6 text-center">
              <DrainRing progress={progress} tone={tone} size={220} stroke={9}>
                <p className={`text-5xl font-bold tabular-nums sm:text-6xl ${overtime ? "text-red-400" : ""}`}>{clock}</p>
              </DrainRing>
              <p className="mt-3 text-lg font-medium">{overtime ? "Over time" : "On time"}</p>
              <p className="mt-1 text-sm text-white/70">Next: Jordan Lee</p>
            </div>
            {view === "alarm" && alarmState !== "dismissed" ? (
              <div
                className={`mb-4 rounded-xl px-4 py-3 ${
                  alarmState === "snoozed" ? "bg-white/15" : "alarm-pulse bg-amber-400 text-stone-900"
                }`}
              >
                {alarmState === "snoozed" ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-medium">Alarm snoozed — back in {formatClock(snoozeLeft)}</p>
                    <button
                      type="button"
                      className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-stone-900"
                      onClick={() => setAlarmState("dismissed")}
                    >
                      Dismiss
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex-1">
                      <p className="text-lg font-bold">Time&apos;s up</p>
                      <p className="text-sm font-medium">The clock keeps running. Dismiss or snooze the alarm.</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="rounded-md bg-stone-900 px-4 py-2 text-sm font-semibold text-white"
                        onClick={() => setAlarmState("dismissed")}
                      >
                        Dismiss
                      </button>
                      <button
                        type="button"
                        className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-stone-900"
                        onClick={() => {
                          setAlarmState("snoozed");
                          setSnoozeLeft(60);
                        }}
                      >
                        Snooze 1 min
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : null}
            <div className="flex flex-wrap justify-center gap-2">
              <span className="rounded-md bg-white/15 px-3 py-2 text-sm">← Back</span>
              <span className="rounded-md bg-white px-4 py-2 text-sm font-medium text-black">Pause</span>
              <span className="rounded-md bg-white/15 px-3 py-2 text-sm">Next →</span>
            </div>
          </div>
        )}
      </PreviewChrome>
      <p className="mt-3 text-xs text-stone-500">
        Browser tab now reads <span className="font-medium text-stone-700">{tabTitle}</span>. Sample forum data only.
      </p>
    </div>
  );
}
