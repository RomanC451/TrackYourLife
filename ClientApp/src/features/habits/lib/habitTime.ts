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

export function formatSlipTimer(startedAtUtc: string, nowMs: number): string {
  const started = Date.parse(startedAtUtc);
  const elapsedMs = Math.max(0, nowMs - started);
  const totalMinutes = Math.floor(elapsedMs / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return `${days}d ${hours}h ${minutes}m`;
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
