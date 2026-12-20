import { describe, it } from "node:test";
import assert from "node:assert";
import {
  buildSchedule,
  formatClockMinutes,
  rotatePresenters,
  DEFAULT_AGENDA_SECTIONS,
  AgendaSection,
} from "../src/lib/agenda.js";

describe("buildSchedule", () => {
  it("builds a schedule from start time, sections, and attendee count", () => {
    const sections: AgendaSection[] = [
      { id: "a", title: "Section A", block: "EQ", kind: "standard", minutes: 30 },
      { id: "b", title: "Section B", block: "IQ", kind: "standard", minutes: 15 },
    ];
    const schedule = buildSchedule(sections, "12:00", 10);

    assert.strictEqual(schedule.items.length, 2);
    assert.strictEqual(schedule.items[0].startClock, 12 * 60);
    assert.strictEqual(schedule.items[0].endClock, 12 * 60 + 30);
    assert.strictEqual(schedule.items[1].startClock, 12 * 60 + 30);
    assert.strictEqual(schedule.items[1].endClock, 12 * 60 + 45);
  });

  it("handles start times that span midnight", () => {
    const sections: AgendaSection[] = [
      { id: "a", title: "Section A", block: "EQ", kind: "standard", minutes: 120 },
    ];
    const schedule = buildSchedule(sections, "23:00", 10);

    assert.strictEqual(schedule.items[0].startClock, 23 * 60);
    assert.strictEqual(schedule.items[0].endClock, 25 * 60);
  });

  it("works with the default agenda", () => {
    const schedule = buildSchedule(DEFAULT_AGENDA_SECTIONS, "12:00", 10);
    assert.strictEqual(schedule.items.length, DEFAULT_AGENDA_SECTIONS.length);
    assert.ok(schedule.totalMinutes > 0);
  });
});

describe("formatClockMinutes", () => {
  it("formats noon correctly", () => {
    assert.strictEqual(formatClockMinutes(12 * 60), "12:00 PM");
  });

  it("formats midnight correctly", () => {
    assert.strictEqual(formatClockMinutes(0), "12:00 AM");
  });

  it("formats afternoon correctly", () => {
    assert.strictEqual(formatClockMinutes(14 * 60 + 30), "2:30 PM");
  });

  it("formats morning correctly", () => {
    assert.strictEqual(formatClockMinutes(9 * 60 + 15), "9:15 AM");
  });
});

describe("rotatePresenters", () => {
  it("assigns presenters to open slots", () => {
    const slots = [
      { eventId: "e1", presenterId: null },
      { eventId: "e2", presenterId: null },
      { eventId: "e3", presenterId: null },
    ];
    const memberIds = ["a", "b", "c"];
    const result = rotatePresenters(slots, memberIds);

    assert.strictEqual(result[0].presenterId, "a");
    assert.strictEqual(result[1].presenterId, "b");
    assert.strictEqual(result[2].presenterId, "c");
  });

  it("continues rotation from existing assignments", () => {
    const slots = [
      { eventId: "e1", presenterId: "b" },
      { eventId: "e2", presenterId: null },
      { eventId: "e3", presenterId: null },
    ];
    const memberIds = ["a", "b", "c"];
    const result = rotatePresenters(slots, memberIds);

    assert.strictEqual(result[0].presenterId, "b");
    assert.strictEqual(result[1].presenterId, "c");
    assert.strictEqual(result[2].presenterId, "a");
  });
});
