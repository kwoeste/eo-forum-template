/**
 * Pure meeting-timer state machine. Every transition takes `now` (epoch ms)
 * so it is deterministic and testable. No imports except types.
 */

import type { AgendaSection } from "./agenda";

export interface TimerSegment {
  id: string;
  sectionId: string;
  sectionTitle: string;
  block: "EQ" | "IQ" | null;
  /** Display label, e.g. "5% Reflections — Jordan Lee". */
  label: string;
  speaker: string | null;
  plannedSeconds: number;
}

export type TimerStatus = "idle" | "running" | "paused" | "ended";

export interface TimerState {
  version: 1;
  mode: "agenda" | "quick";
  eventId: string | null;
  segments: TimerSegment[];
  index: number;
  status: TimerStatus;
  /** Committed elapsed time per segment (ms), excluding the live run. */
  elapsedMs: number[];
  /** Extra time granted per segment (seconds). */
  extensionSeconds: number[];
  /** Epoch ms when the current run started; null when not running. */
  runningSince: number | null;
  startedAt: number | null;
  endedAt: number | null;
}

export type TimerPhase = "green" | "amber" | "red" | "overtime";

export interface PersonInfo {
  id: string;
  name: string;
}

/** Expand agenda sections into timer segments (per-member sections get one per attendee). */
export function buildSegments(
  sections: AgendaSection[],
  attendees: PersonInfo[],
  presenterName: string | null = null
): TimerSegment[] {
  const segments: TimerSegment[] = [];
  for (const section of sections) {
    if (section.kind === "per-member") {
      attendees.forEach((person, i) => {
        segments.push({
          id: `${section.id}::${person.id}::${i}`,
          sectionId: section.id,
          sectionTitle: section.title,
          block: section.block,
          label: `${section.title} — ${person.name}`,
          speaker: person.name,
          plannedSeconds: section.minutes * 60,
        });
      });
    } else {
      const speaker = section.kind === "deep-dive" ? presenterName : null;
      segments.push({
        id: section.id,
        sectionId: section.id,
        sectionTitle: section.title,
        block: section.block,
        label: speaker ? `${section.title} — ${speaker}` : section.title,
        speaker,
        plannedSeconds: section.minutes * 60,
      });
    }
  }
  return segments;
}

export function quickSegment(seconds: number): TimerSegment {
  const clamped = Math.max(1, Math.min(24 * 3600, Math.round(seconds)));
  return {
    id: "quick",
    sectionId: "quick",
    sectionTitle: "Quick timer",
    block: null,
    label: `Quick timer · ${formatSeconds(clamped)}`,
    speaker: null,
    plannedSeconds: clamped,
  };
}

export function createTimerState(
  segments: TimerSegment[],
  mode: TimerState["mode"] = "agenda",
  eventId: string | null = null
): TimerState {
  return {
    version: 1,
    mode,
    eventId,
    segments,
    index: 0,
    status: "idle",
    elapsedMs: segments.map(() => 0),
    extensionSeconds: segments.map(() => 0),
    runningSince: null,
    startedAt: null,
    endedAt: null,
  };
}

function commit(state: TimerState, now: number): TimerState {
  if (state.status !== "running" || state.runningSince === null) return state;
  const elapsedMs = [...state.elapsedMs];
  elapsedMs[state.index] += Math.max(0, now - state.runningSince);
  return { ...state, elapsedMs, runningSince: now };
}

export function start(state: TimerState, now: number): TimerState {
  if (state.segments.length === 0 || state.status === "running" || state.status === "ended") {
    return state;
  }
  return {
    ...state,
    status: "running",
    runningSince: now,
    startedAt: state.startedAt ?? now,
  };
}

export const resume = start;

export function pause(state: TimerState, now: number): TimerState {
  if (state.status !== "running") return state;
  return { ...commit(state, now), status: "paused", runningSince: null };
}

function goTo(state: TimerState, index: number, now: number): TimerState {
  if (index < 0 || index >= state.segments.length || index === state.index) return state;
  const committed = commit(state, now);
  return {
    ...committed,
    index,
    runningSince: committed.status === "running" ? now : null,
  };
}

/** Advance to the next segment. On the last segment, ends the meeting. */
export function next(state: TimerState, now: number): TimerState {
  if (state.status === "ended") return state;
  if (state.index >= state.segments.length - 1) return end(state, now);
  return goTo(state, state.index + 1, now);
}

export function back(state: TimerState, now: number): TimerState {
  if (state.status === "ended") return state;
  return goTo(state, state.index - 1, now);
}

export function jumpTo(state: TimerState, index: number, now: number): TimerState {
  if (state.status === "ended") return state;
  return goTo(state, index, now);
}

/**
 * Reset the current segment to its full planned time and stop the clock.
 * Extensions for the segment are cleared. In agenda mode the meeting stays
 * in progress (paused at this step, other segments untouched); a quick timer
 * goes all the way back to Ready, including after it was stopped.
 */
export function resetSegment(state: TimerState): TimerState {
  if (state.segments.length === 0) return state;
  if (state.mode === "quick") return resetAll(state);
  if (state.status === "ended") return state;
  const elapsedMs = [...state.elapsedMs];
  const extensionSeconds = [...state.extensionSeconds];
  elapsedMs[state.index] = 0;
  extensionSeconds[state.index] = 0;
  return {
    ...state,
    elapsedMs,
    extensionSeconds,
    status: state.status === "idle" ? "idle" : "paused",
    runningSince: null,
  };
}

/** Back to Ready at step 1 with no elapsed time, extensions, or end time. */
export function resetAll(state: TimerState): TimerState {
  return createTimerState(state.segments, state.mode, state.eventId);
}

/** True when the current segment has not used any time yet (show "Ready"). */
export function isSegmentFresh(state: TimerState, now: number): boolean {
  return state.status !== "running" && state.status !== "ended" && segmentElapsedMs(state, state.index, now) === 0;
}

export function extend(state: TimerState, seconds: number): TimerState {
  if (state.status === "ended" || state.segments.length === 0) return state;
  const extensionSeconds = [...state.extensionSeconds];
  extensionSeconds[state.index] = Math.max(0, extensionSeconds[state.index] + seconds);
  return { ...state, extensionSeconds };
}

export function end(state: TimerState, now: number): TimerState {
  if (state.status === "ended") return state;
  const committed = commit(state, now);
  return { ...committed, status: "ended", runningSince: null, endedAt: now };
}

export function segmentElapsedMs(state: TimerState, index: number, now: number): number {
  const base = state.elapsedMs[index] ?? 0;
  if (index === state.index && state.status === "running" && state.runningSince !== null) {
    return base + Math.max(0, now - state.runningSince);
  }
  return base;
}

export function allottedMs(state: TimerState, index: number): number {
  const segment = state.segments[index];
  if (!segment) return 0;
  return (segment.plannedSeconds + (state.extensionSeconds[index] ?? 0)) * 1000;
}

/** Remaining ms for the current segment; negative once in overtime. */
export function remainingMs(state: TimerState, now: number): number {
  return allottedMs(state, state.index) - segmentElapsedMs(state, state.index, now);
}

/**
 * Warning threshold: `warningSeconds` (default 60s) for timers of 5 minutes
 * or more; 20% of the allotted time for shorter timers.
 * Red threshold: last 15s, or 10% of allotted for very short timers.
 */
export function thresholds(allotted: number, warningSeconds = 60): { warnMs: number; redMs: number } {
  const shortTimer = allotted < 5 * 60 * 1000;
  const warnMs = shortTimer ? allotted * 0.2 : warningSeconds * 1000;
  const redMs = Math.min(15_000, allotted * 0.1);
  return { warnMs, redMs };
}

export function phaseFor(remaining: number, allotted: number, warningSeconds = 60): TimerPhase {
  if (remaining <= 0) return "overtime";
  const { warnMs, redMs } = thresholds(allotted, warningSeconds);
  if (remaining <= redMs) return "red";
  if (remaining <= warnMs) return "amber";
  return "green";
}

/** Fraction of the segment still remaining; 0 once in overtime. */
export function drainProgress(remaining: number, allotted: number): number {
  if (allotted <= 0 || remaining <= 0) return 0;
  return Math.min(1, remaining / allotted);
}

export function plannedTotalSeconds(state: TimerState): number {
  return state.segments.reduce((sum, segment) => sum + segment.plannedSeconds, 0);
}

/**
 * Running variance vs. plan in ms (positive = over, negative = under).
 * Completed/visited segments count actual - planned; the current segment only
 * counts once it runs past its planned time. Untouched segments count 0.
 */
export function varianceMs(state: TimerState, now: number): number {
  let total = 0;
  state.segments.forEach((segment, i) => {
    const elapsed = segmentElapsedMs(state, i, now);
    const planned = segment.plannedSeconds * 1000;
    if (i === state.index && state.status !== "ended") {
      total += Math.max(0, elapsed - planned);
    } else if (elapsed > 0 || i < state.index) {
      total += elapsed - planned;
    }
  });
  return total;
}

/** Estimated end time (epoch ms): now + rest of current + allotted for remaining segments. */
export function estimatedEnd(state: TimerState, now: number): number {
  if (state.status === "ended") return state.endedAt ?? now;
  let remaining = Math.max(0, remainingMs(state, now));
  for (let i = state.index + 1; i < state.segments.length; i += 1) {
    remaining += Math.max(0, allottedMs(state, i) - segmentElapsedMs(state, i, now));
  }
  return now + remaining;
}

export interface SectionSummary {
  sectionId: string;
  title: string;
  block: "EQ" | "IQ" | null;
  plannedSeconds: number;
  actualSeconds: number;
  segments: { label: string; speaker: string | null; plannedSeconds: number; actualSeconds: number }[];
}

export interface MeetingSummary {
  plannedSeconds: number;
  actualSeconds: number;
  sections: SectionSummary[];
}

export function summarize(state: TimerState, now: number): MeetingSummary {
  const sections: SectionSummary[] = [];
  const byId = new Map<string, SectionSummary>();
  state.segments.forEach((segment, i) => {
    const actualSeconds = Math.round(segmentElapsedMs(state, i, now) / 1000);
    let section = byId.get(segment.sectionId);
    if (!section) {
      section = {
        sectionId: segment.sectionId,
        title: segment.sectionTitle,
        block: segment.block,
        plannedSeconds: 0,
        actualSeconds: 0,
        segments: [],
      };
      byId.set(segment.sectionId, section);
      sections.push(section);
    }
    section.plannedSeconds += segment.plannedSeconds;
    section.actualSeconds += actualSeconds;
    section.segments.push({
      label: segment.label,
      speaker: segment.speaker,
      plannedSeconds: segment.plannedSeconds,
      actualSeconds,
    });
  });
  return {
    plannedSeconds: sections.reduce((sum, s) => sum + s.plannedSeconds, 0),
    actualSeconds: sections.reduce((sum, s) => sum + s.actualSeconds, 0),
    sections,
  };
}

/** "4:05", "1:02:03", "-0:12". Rounds toward showing a full second while counting down. */
export function formatSeconds(totalSeconds: number): string {
  const negative = totalSeconds < 0;
  const abs = Math.abs(Math.trunc(totalSeconds));
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  const body = h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${m}:${String(s).padStart(2, "0")}`;
  return negative ? `-${body}` : body;
}

/** Display seconds for a countdown: ceil while positive, floor-ish while negative. */
export function displaySeconds(remaining: number): number {
  return remaining >= 0 ? Math.ceil(remaining / 1000) : -Math.floor(-remaining / 1000);
}

/** Basic shape check for state restored from localStorage. */
export function isTimerState(value: unknown): value is TimerState {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<TimerState>;
  return (
    v.version === 1 &&
    Array.isArray(v.segments) &&
    Array.isArray(v.elapsedMs) &&
    Array.isArray(v.extensionSeconds) &&
    v.elapsedMs.length === v.segments.length &&
    v.extensionSeconds.length === v.segments.length &&
    typeof v.index === "number" &&
    v.index >= 0 &&
    v.index < Math.max(1, v.segments.length) &&
    (v.status === "idle" || v.status === "running" || v.status === "paused" || v.status === "ended")
  );
}
