import type { HabitHistoryDayDto } from "@/services/openapi";

import { formatClockTime, formatHistoryDate } from "../lib/habitTime";

type HabitHistoryProps = {
  days: HabitHistoryDayDto[];
  kind: "good" | "bad";
};

function HabitHistory({ days, kind }: HabitHistoryProps) {
  if (days.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Last 14 days</p>
      <div className="flex flex-wrap gap-1">
        {days.map((day) => {
          const label =
            kind === "good"
              ? day.scheduled
                ? day.completed
                  ? "Done"
                  : day.checkedTimes.length > 0
                    ? day.checkedTimes.map(formatClockTime).join(", ")
                    : "Missed"
                : "Off"
              : day.slipCount > 0
                ? `${day.slipCount} slip${day.slipCount === 1 ? "" : "s"}`
                : "Clear";

          return (
            <div
              key={day.date}
              className="min-w-14 rounded-md border px-2 py-1 text-center text-xs"
              title={`${day.date}: ${label}`}
            >
              <div className="font-medium">{formatHistoryDate(day.date)}</div>
              <div className="text-muted-foreground">{label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default HabitHistory;
