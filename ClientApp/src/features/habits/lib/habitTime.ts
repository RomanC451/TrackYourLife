import type { DayOfWeek, HabitHistoryDayDto } from "@/services/openapi";

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const WEEKDAYS_ONLY: DayOfWeek[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

export const WEEKEND: DayOfWeek[] = ["Saturday", "Sunday"];

export type Weekday = (typeof WEEKDAYS)[number];

export function browserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function formatClockTime(time: string): string {
  return time.slice(0, 5);
}

export function toApiTime(time: string): string {
  return time.length === 5 ? `${time}:00` : time;
}

export function formatHistoryDate(date: string): string {
  const [, month, day] = date.split("-");
  return `${day}/${month}`;
}

export function slipElapsed(
  startedAtUtc: string,
  nowMs: number,
): { days: number; hours: number; minutes: number } {
  const started = Date.parse(startedAtUtc);
  const elapsedMs = Math.max(0, nowMs - started);
  const totalMinutes = Math.floor(elapsedMs / 60_000);
  return {
    days: Math.floor(totalMinutes / (60 * 24)),
    hours: Math.floor((totalMinutes % (60 * 24)) / 60),
    minutes: totalMinutes % 60,
  };
}

export function formatSlipTimer(startedAtUtc: string, nowMs: number): string {
  const { days, hours, minutes } = slipElapsed(startedAtUtc, nowMs);
  return `${days}d ${hours}h ${minutes}m`;
}

export function scheduleLabel(weekdays: readonly DayOfWeek[]): string {
  if (WEEKDAYS.every((day) => weekdays.includes(day))) {
    return "Every day";
  }
  if (
    WEEKDAYS_ONLY.every((day) => weekdays.includes(day)) &&
    weekdays.length === WEEKDAYS_ONLY.length
  ) {
    return "Weekdays";
  }
  if (
    WEEKEND.every((day) => weekdays.includes(day)) &&
    weekdays.length === WEEKEND.length
  ) {
    return "Weekends";
  }
  return WEEKDAYS.filter((day) => weekdays.includes(day))
    .map((day) => day.slice(0, 3))
    .join(" · ");
}

export function weekdayInitial(date: string): string {
  const weekday = new Date(`${date}T12:00:00`).getDay();
  return ["S", "M", "T", "W", "T", "F", "S"][weekday] ?? "";
}

export type GoodHistoryStatus = "done" | "partial" | "open" | "missed" | "off";

export function goodHistoryStatus(
  day: HabitHistoryDayDto,
  today: string,
): GoodHistoryStatus {
  if (!day.scheduled) {
    return "off";
  }
  if (day.completed) {
    return "done";
  }
  if (day.checkedTimes.length > 0) {
    return "partial";
  }
  if (day.date === today) {
    return "open";
  }
  return "missed";
}

export function toDateTimeLocalValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function dateTimeLocalToUtcIso(value: string): string {
  return new Date(value).toISOString();
}

export function formatUtcInLocal(utc: string): string {
  return new Date(utc).toLocaleString();
}
