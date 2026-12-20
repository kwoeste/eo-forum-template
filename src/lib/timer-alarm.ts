/**
 * Pure overtime-alarm state machine. Every transition takes `now` (epoch ms)
 * so it is deterministic and testable. No imports.
 */

export const ALARM_SNOOZE_MS = 60_000;
export const ALARM_REPEAT_MS = 1_600;

export type AlarmStatus = "idle" | "ringing" | "snoozed" | "dismissed";

export interface AlarmState {
  status: AlarmStatus;
  /** Epoch ms when a snooze ends; only set while status is "snoozed". */
  snoozeUntil: number | null;
  /** Overtime episode this state applies to; null when idle / not in overtime. */
  episodeKey: string | null;
}

export function createAlarmState(): AlarmState {
  return { status: "idle", snoozeUntil: null, episodeKey: null };
}

export function alarmEpisodeKey(mode: string, index: number, startedAt: number | null): string {
  return `${mode}:${index}:${startedAt ?? 0}`;
}

export function sameAlarm(a: AlarmState, b: AlarmState): boolean {
  return a.status === b.status && a.snoozeUntil === b.snoozeUntil && a.episodeKey === b.episodeKey;
}

/**
 * Sync the alarm to the current timer situation.
 *
 * - Leaves overtime (or a new episode): re-arms to idle, or starts ringing
 *   immediately if this new episode is already in overtime and running.
 * - Dismissed stays dismissed for the same overtime episode.
 * - Snoozed stays silent until `snoozeUntil`, then rings if still in overtime.
 * - Pause / end do not ring (the client also hides the bar when not running);
 *   dismissed and snooze are kept so resume behaves as expected.
 */
export function syncAlarm(
  alarm: AlarmState,
  input: {
    episodeKey: string;
    running: boolean;
    inOvertime: boolean;
    now: number;
  }
): AlarmState {
  const { episodeKey, running, inOvertime, now } = input;

  if (!inOvertime) {
    return alarm.status === "idle" && alarm.episodeKey === null && alarm.snoozeUntil === null
      ? alarm
      : createAlarmState();
  }

  if (alarm.episodeKey !== episodeKey) {
    return running
      ? { status: "ringing", snoozeUntil: null, episodeKey }
      : { status: "idle", snoozeUntil: null, episodeKey };
  }

  if (alarm.status === "dismissed") {
    return alarm;
  }

  if (alarm.status === "snoozed") {
    if (alarm.snoozeUntil !== null && now < alarm.snoozeUntil) return alarm;
    const next: AlarmState = { status: "ringing", snoozeUntil: null, episodeKey };
    return sameAlarm(alarm, next) ? alarm : next;
  }

  if (!running && alarm.status === "idle") return alarm;

  if (running) {
    const next: AlarmState = { status: "ringing", snoozeUntil: null, episodeKey };
    return sameAlarm(alarm, next) ? alarm : next;
  }

  return alarm;
}

/** Stop the sound for this overtime episode; the clock can keep running negative. */
export function dismissAlarm(alarm: AlarmState): AlarmState {
  if (alarm.status === "idle" && alarm.episodeKey === null) return alarm;
  if (alarm.status === "dismissed" && alarm.snoozeUntil === null) return alarm;
  return { status: "dismissed", snoozeUntil: null, episodeKey: alarm.episodeKey };
}

/** Silence for `durationMs` (default 1 minute). Resumes ringing if still in overtime. */
export function snoozeAlarm(alarm: AlarmState, now: number, durationMs = ALARM_SNOOZE_MS): AlarmState {
  if (alarm.status === "idle" && alarm.episodeKey === null) return alarm;
  if (alarm.status === "dismissed") return alarm;
  return { status: "snoozed", snoozeUntil: now + durationMs, episodeKey: alarm.episodeKey };
}

export function isAlarmRinging(alarm: AlarmState, running: boolean): boolean {
  return running && alarm.status === "ringing";
}

export function isAlarmSnoozed(alarm: AlarmState, running: boolean): boolean {
  return running && alarm.status === "snoozed";
}

export function isAlarmAudible(alarm: AlarmState, running: boolean, soundOn: boolean): boolean {
  return soundOn && isAlarmRinging(alarm, running);
}

/** Remaining snooze time in ms, or null when not snoozed. */
export function snoozeRemainingMs(alarm: AlarmState, now: number): number | null {
  if (alarm.status !== "snoozed" || alarm.snoozeUntil === null) return null;
  return Math.max(0, alarm.snoozeUntil - now);
}
