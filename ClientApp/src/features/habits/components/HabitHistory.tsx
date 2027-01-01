import { cn } from "@/lib/utils";
import type { HabitHistoryDayDto } from "@/services/openapi";

import {
  formatClockTime,
  formatHistoryDate,
  formatHistoryWeekday,
} from "../lib/habitTime";

type HabitHistoryProps = {
  days: HabitHistoryDayDto[];
  kind: "good" | "bad";
};

function historyLabel(day: HabitHistoryDayDto, kind: "good" | "bad"): string {
  if (kind === "good") {
    if (!day.scheduled) {
      return "Off";
    }
    if (day.completed) {
      return "Done";
    }
    if (day.checkedTimes.length > 0) {
      return "Partial";
    }
    return "Missed";
  }

  if (day.slipCount > 0) {
    return `${day.slipCount} slip${day.slipCount === 1 ? "" : "s"}`;
  }
  return "Clear";
}

function historyTone(day: HabitHistoryDayDto, kind: "good" | "bad"): string {
  if (kind === "good") {
    if (!day.scheduled) {
      return "border-transparent bg-muted/50 text-muted-foreground";
    }
    if (day.completed) {
      return "border-primary/30 bg-primary/15 text-foreground";
    }
    if (day.checkedTimes.length > 0) {
      return "border-primary/20 bg-primary/8 text-foreground";
    }
    return "border-destructive/25 bg-destructive/10 text-foreground";
  }

  if (day.slipCount > 0) {
    return "border-destructive/25 bg-destructive/10 text-foreground";
  }
  return "border-primary/20 bg-primary/10 text-foreground";
}

function HabitHistory({ days, kind }: HabitHistoryProps) {
  if (days.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium">Last 14 days</p>
        <p className="text-xs text-muted-foreground">
          {kind === "good"
            ? "Done days keep the streak"
            : "Clear days protect the timer"}
        </p>
      </div>
      <ol className="flex flex-wrap gap-1.5">
        {days.map((day) => {
          const label = historyLabel(day, kind);
          return (
            <li key={day.date} className="w-14">
              <div
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center rounded-md border px-1 py-1 text-center",
                  historyTone(day, kind),
                )}
                title={
                  kind === "good" &&
                  day.checkedTimes.length > 0 &&
                  !day.completed
                    ? `${day.date}: Partial (${day.checkedTimes.map(formatClockTime).join(", ")})`
                    : `${day.date}: ${label}`
                }
              >
                <span className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                  {formatHistoryWeekday(day.date)}
                </span>
                <span className="text-xs font-semibold">
                  {formatHistoryDate(day.date).slice(0, 2)}
                </span>
                <span className="max-w-full truncate text-[10px] leading-tight">
                  {label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default HabitHistory;
