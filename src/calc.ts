export interface Inputs {
  meeting: string; // "HH:MM" (24h)
  travel: number; // minutes
  prep: number; // minutes
  buffer: number; // minutes
}

export interface Plan {
  prepAt: Date; // start getting ready
  leaveAt: Date; // leave the door
  arriveAt: Date; // reach the destination
  meetingAt: Date;
}

export type Phase = "upcoming" | "preparing" | "late" | "over";

const MINUTE = 60_000;
const pad = (n: number) => String(n).padStart(2, "0");

export function parseTime(value: string): [number, number] | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return [hours, minutes];
}

/**
 * leave  = meeting - buffer - travel
 * prepAt = leave - prep
 * If the meeting time already passed today, it means tomorrow.
 */
export function computePlan(
  input: Inputs,
  now: Date = new Date(),
): Plan | null {
  const time = parseTime(input.meeting);
  if (!time) return null;

  const meetingAt = new Date(now);
  meetingAt.setHours(time[0], time[1], 0, 0);
  if (meetingAt.getTime() <= now.getTime())
    meetingAt.setDate(meetingAt.getDate() + 1);

  const arriveAt = new Date(meetingAt.getTime() - input.buffer * MINUTE);
  const leaveAt = new Date(arriveAt.getTime() - input.travel * MINUTE);
  const prepAt = new Date(leaveAt.getTime() - input.prep * MINUTE);
  return { prepAt, leaveAt, arriveAt, meetingAt };
}

export function getPhase(plan: Plan, now: Date = new Date()): Phase {
  const t = now.getTime();
  if (t >= plan.meetingAt.getTime()) return "over";
  if (t >= plan.leaveAt.getTime()) return "late";
  if (t >= plan.prepAt.getTime()) return "preparing";
  return "upcoming";
}

export const formatClock = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}`;

const dayStart = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** "", "tomorrow" or "yesterday" relative to today. */
export function dayLabel(date: Date, now: Date = new Date()): string {
  const diff = Math.round((dayStart(date) - dayStart(now)) / 86_400_000);
  if (diff === 1) return "tomorrow";
  if (diff === -1) return "yesterday";
  if (diff > 1) return `in ${diff} days`;
  if (diff < -1) return `${-diff} days ago`;
  return "";
}

/** 4452000 -> "1h 14m 12s" */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}h ${pad(m)}m ${pad(s)}s`;
  if (m > 0) return `${m}m ${pad(s)}s`;
  return `${s}s`;
}

/** 85 -> "1 h 25 min", 30 -> "30 min" */
export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function clampMinutes(value: unknown, max: number): number {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, max);
}

export function summaryText(
  input: Inputs,
  plan: Plan,
  destination: string,
): string {
  const to = destination ? ` to ${destination}` : "";
  const parts = [
    `Leave at ${formatClock(plan.leaveAt)}${to} for your ${input.meeting} meeting.`,
  ];
  if (input.prep > 0)
    parts.push(`Start getting ready at ${formatClock(plan.prepAt)}.`);
  const extras = [`travel ${formatMinutes(input.travel)}`];
  if (input.buffer > 0) extras.push(`buffer ${formatMinutes(input.buffer)}`);
  parts.push(`(${extras.join(", ")})`);
  return parts.join(" ");
}
