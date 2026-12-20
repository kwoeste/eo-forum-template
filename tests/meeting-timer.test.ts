import { describe, it } from "node:test";
import assert from "node:assert";
import {
  buildSegments,
  quickSegment,
  createTimerState,
  start,
  pause,
  next,
  back,
  end,
  formatSeconds,
  summarize,
  segmentElapsedMs,
  TimerState,
} from "../src/lib/meeting-timer.js";
import type { AgendaSection } from "../src/lib/agenda.js";

const testSections: AgendaSection[] = [
  { id: "a", title: "A", block: "EQ", kind: "standard", minutes: 5 },
  { id: "b", title: "B", block: "IQ", kind: "standard", minutes: 5 },
];

describe("buildSegments", () => {
  it("builds timer segments from agenda sections", () => {
    const segments = buildSegments(testSections, [], null);

    assert.strictEqual(segments.length, 2);
    assert.strictEqual(segments[0].plannedSeconds, 300);
    assert.strictEqual(segments[1].plannedSeconds, 300);
    assert.strictEqual(segments[0].label, "A");
    assert.strictEqual(segments[1].label, "B");
  });

  it("expands per-member sections", () => {
    const perMemberSection: AgendaSection[] = [
      { id: "5p", title: "5%", block: "EQ", kind: "per-member", minutes: 7 },
    ];
    const attendees = [
      { id: "p1", name: "Alice" },
      { id: "p2", name: "Bob" },
    ];
    const segments = buildSegments(perMemberSection, attendees, null);

    assert.strictEqual(segments.length, 2);
    assert.strictEqual(segments[0].label, "5% — Alice");
    assert.strictEqual(segments[1].label, "5% — Bob");
    assert.strictEqual(segments[0].plannedSeconds, 420);
  });
});

describe("quickSegment", () => {
  it("creates a quick timer segment", () => {
    const seg = quickSegment(300);
    assert.strictEqual(seg.plannedSeconds, 300);
    assert.strictEqual(seg.id, "quick");
  });
});

describe("start", () => {
  it("starts the timer", () => {
    const segments = buildSegments(testSections, [], null);
    const state = createTimerState(segments);
    const now = Date.now();
    const started = start(state, now);

    assert.strictEqual(started.status, "running");
    assert.strictEqual(started.runningSince, now);
  });
});

describe("pause", () => {
  it("pauses a running timer", () => {
    const segments = buildSegments(testSections, [], null);
    const now = Date.now();
    let state = createTimerState(segments);
    state = start(state, now - 10000);
    const paused = pause(state, now);

    assert.strictEqual(paused.status, "paused");
    assert.strictEqual(paused.elapsedMs[0], 10000);
  });
});

describe("next", () => {
  it("advances to the next segment", () => {
    const segments = buildSegments(testSections, [], null);
    const now = Date.now();
    let state = createTimerState(segments);
    state = start(state, now - 60000);
    const nextState = next(state, now);

    assert.strictEqual(nextState.index, 1);
    assert.strictEqual(nextState.elapsedMs[0], 60000);
  });

  it("ends the timer if on the last segment", () => {
    const segments = buildSegments([testSections[0]], [], null);
    const now = Date.now();
    let state = createTimerState(segments);
    state = start(state, now - 60000);
    const nextState = next(state, now);

    assert.strictEqual(nextState.status, "ended");
  });
});

describe("back", () => {
  it("goes back to the previous segment", () => {
    const segments = buildSegments(testSections, [], null);
    const now = Date.now();
    let state = createTimerState(segments);
    state = start(state, now);
    state = next(state, now);
    const prevState = back(state, now);

    assert.strictEqual(prevState.index, 0);
  });

  it("does nothing if on the first segment", () => {
    const segments = buildSegments(testSections, [], null);
    const state = createTimerState(segments);
    const prevState = back(state, Date.now());

    assert.strictEqual(prevState.index, 0);
  });
});

describe("formatSeconds", () => {
  it("formats seconds as m:ss", () => {
    assert.strictEqual(formatSeconds(0), "0:00");
    assert.strictEqual(formatSeconds(59), "0:59");
    assert.strictEqual(formatSeconds(60), "1:00");
    assert.strictEqual(formatSeconds(125), "2:05");
    assert.strictEqual(formatSeconds(3600), "1:00:00");
  });

  it("handles negative values", () => {
    assert.strictEqual(formatSeconds(-30), "-0:30");
  });
});

describe("summarize", () => {
  it("summarizes a completed timer session", () => {
    const segments = buildSegments(testSections, [], null);
    let state = createTimerState(segments);
    
    const startTime = Date.now();
    state = start(state, startTime);
    state = { ...state, elapsedMs: [350000, 0] };
    state = next(state, startTime + 350000);
    state = { ...state, elapsedMs: [350000, 500000] };
    state = end(state, startTime + 850000);

    const summary = summarize(state, startTime + 850000);

    assert.strictEqual(summary.plannedSeconds, 600);
    assert.strictEqual(summary.sections.length, 2);
    assert.strictEqual(summary.sections[0].actualSeconds, 350);
    assert.strictEqual(summary.sections[1].actualSeconds, 500);
  });
});
