import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import type { HabitHistoryDayDto } from "@/services/openapi";

import {
  formatClockTime,
  formatHistoryDate,
  goodHistoryStatus,
  weekdayInitial,
} from "../lib/habitTime";

type HabitHistoryProps = {
  days: HabitHistoryDayDto[];
  kind: "good" | "bad";
  today: string;
};

const partialStyle = {
  background:
    "linear-gradient(to top, hsl(var(--primary)) 50%, color-mix(in srgb, hsl(var(--primary)) 16%, transparent) 50%)",
};

function goodSquareClass(status: ReturnType<typeof goodHistoryStatus>) {
  switch (status) {
    case "done":
      return "bg-primary text-primary-foreground";
    case "partial":
      return "ring-1 ring-inset ring-primary/30";
    case "open":
      return "border border-primary/70 bg-primary/10";
    case "missed":
      return "bg-foreground/[0.07]";
    case "off":
      return "border border-dashed border-foreground/20";
  }
}

function HabitHistory({ days, kind, today }: HabitHistoryProps) {
  if (days.length === 0) {
    return null;
  }

  const legend =
    kind === "good"
      ? [
          { label: "Done", swatch: "bg-primary" },
          { label: "Partial", swatch: "", style: partialStyle },
          { label: "Missed", swatch: "bg-foreground/[0.07]" },
          {
            label: "Off",
            swatch: "border border-dashed border-foreground/25",
          },
        ]
      : [
          { label: "Clear", swatch: "bg-foreground/[0.08]" },
          {
            label: "Slips",
            swatch: "bg-destructive/25 ring-1 ring-inset ring-destructive/50",
          },
        ];

  return (
    <div>
      <p className="mb-1.5 text-[11px] font-medium text-muted-foreground">
        Last 14 days
      </p>
      <ol className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1">
        {days.map((day) => {
          const isToday = day.date === today;
          const status = kind === "good" ? goodHistoryStatus(day, today) : null;
          const label =
            kind === "good"
              ? status === "done"
                ? "Done"
                : status === "partial"
                  ? day.checkedTimes.map(formatClockTime).join(", ")
                  : status === "open"
                    ? "Open"
                    : status === "off"
                      ? "Off"
                      : "Missed"
              : day.slipCount > 0
                ? `${day.slipCount} slip${day.slipCount === 1 ? "" : "s"}`
                : "Clear";

          return (
            <li key={day.date} className="flex flex-col items-center gap-1">
              <span
                aria-hidden
                className={cn(
                  "font-mono text-[9px] leading-none",
                  isToday
                    ? "font-semibold text-primary"
                    : "text-muted-foreground/70",
                )}
              >
                {weekdayInitial(day.date)}
              </span>
              <span
                title={`${formatHistoryDate(day.date)} · ${label}`}
                style={status === "partial" ? partialStyle : undefined}
                className={cn(
                  "flex h-6 w-full items-center justify-center rounded-[5px] text-[10px] leading-none font-semibold tabular-nums",
                  kind === "good" && status
                    ? goodSquareClass(status)
                    : day.slipCount > 0
                      ? "bg-destructive/25 text-destructive ring-1 ring-destructive/50 ring-inset"
                      : "bg-foreground/[0.08]",
                  isToday &&
                    "ring-2 ring-primary/50 ring-offset-2 ring-offset-card",
                )}
              >
                {kind === "good" && status === "done" ? (
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                ) : kind === "bad" && day.slipCount > 0 ? (
                  day.slipCount
                ) : kind === "bad" ? (
                  <span
                    aria-hidden
                    className="size-1 rounded-full bg-foreground/30"
                  />
                ) : null}
              </span>
              <span className="sr-only">
                {formatHistoryDate(day.date)}: {label}
              </span>
            </li>
          );
        })}
      </ol>
      <ul className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        {legend.map((item) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <span
              aria-hidden
              style={item.style}
              className={cn("size-2.5 rounded-[3px]", item.swatch)}
            />
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default HabitHistory;
