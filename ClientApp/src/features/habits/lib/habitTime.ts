export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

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

export type SlipTimerParts = {
  days: number;
  hours: number;
  minutes: number;
};

export function getSlipTimerParts(
  startedAtUtc: string,
  nowMs: number,
): SlipTimerParts {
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
  const { days, hours, minutes } = getSlipTimerParts(startedAtUtc, nowMs);
  return `${days}d ${hours}h ${minutes}m`;
}

export function slipFreeStatusLabel(parts: SlipTimerParts): string {
  if (parts.days >= 30) {
    return "A month slip-free";
  }
  if (parts.days >= 14) {
    return "Two weeks slip-free";
  }
  if (parts.days >= 7) {
    return "A full week slip-free";
  }
  if (parts.days >= 3) {
    return "Three days strong";
  }
  if (parts.days >= 1) {
    return "One day slip-free";
  }
  if (parts.hours >= 1) {
    return "Keep protecting this streak";
  }
  return "The timer just started";
}

export function formatHistoryWeekday(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "narrow",
  });
}

export function formatScheduleDays(weekdays: readonly string[]): string {
  if (weekdays.length === 7) {
    return "Every day";
  }
  if (
    weekdays.length === 5 &&
    WEEKDAYS.slice(0, 5).every((day) => weekdays.includes(day))
  ) {
    return "Weekdays";
  }
  return weekdays.map((day) => day.slice(0, 3)).join(", ");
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
