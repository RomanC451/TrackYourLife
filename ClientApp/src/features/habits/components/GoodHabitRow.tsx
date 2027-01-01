import { Check, ChevronDown, Flame, Pencil, Trash2, Undo2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { GoodHabitDto } from "@/services/openapi";

import { formatClockTime, scheduleLabel } from "../lib/habitTime";
import HabitHistory from "./HabitHistory";
import { btnGhost, btnGhostDanger } from "./habitUi";

type GoodHabitRowProps = {
  habit: GoodHabitDto;
  today: string;
  expanded: boolean;
  busy: boolean;
  onToggleExpand: () => void;
  onToggleTime: (time: string, checked: boolean) => void;
  onUndoToday: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

function GoodHabitRow({
  habit,
  today,
  expanded,
  busy,
  onToggleExpand,
  onToggleTime,
  onUndoToday,
  onEdit,
  onDelete,
}: GoodHabitRowProps) {
  const checked = habit.todaysCheckedTimes.map(formatClockTime);
  const times = habit.todaysTimes.length > 0 ? habit.todaysTimes : habit.times;
  const done = habit.scheduledToday && habit.completedToday;
  const left = Math.max(
    0,
    habit.todaysTimes.length - habit.todaysCheckedTimes.length,
  );

  return (
    <li className={cn("transition-colors", done && "bg-primary/[0.055]")}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-2 px-3.5 py-3 sm:grid-cols-[minmax(0,1fr)_4.5rem_6.5rem_10.75rem_1.75rem] sm:gap-x-3 sm:px-4 sm:py-2.5">
        <div className="min-w-0 sm:col-start-1 sm:row-start-1">
          <p className="flex min-w-0 items-baseline gap-1.5 leading-tight">
            <span className="truncate text-[15px] font-medium tracking-[-0.01em]">
              {habit.name}
            </span>
            <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
              · {scheduleLabel(habit.weekdays)}
            </span>
          </p>
          <p className="mt-1 text-xs leading-none text-muted-foreground sm:hidden">
            {scheduleLabel(habit.weekdays)}
          </p>
        </div>

        <div className="col-start-3 row-start-2 flex items-center justify-end sm:col-start-2 sm:row-start-1">
          {!habit.scheduledToday ? (
            <span className="text-xs leading-none text-muted-foreground/80">
              Rest day
            </span>
          ) : done ? (
            <span
              key="done"
              className="animate-pop inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] leading-4 font-semibold text-primary-foreground"
            >
              <Check className="size-3" strokeWidth={3} aria-hidden />
              Done
            </span>
          ) : (
            <span className="text-xs leading-none text-muted-foreground tabular-nums">
              <span className="font-semibold text-foreground/90">{left}</span>{" "}
              left
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:col-start-3 sm:row-start-1 sm:justify-end">
          <span
            className={cn(
              "inline-flex items-center gap-1 tabular-nums",
              habit.currentStreak > 0
                ? "text-primary"
                : "text-muted-foreground/70",
            )}
            title={`Current streak ${habit.currentStreak} · Best streak ${habit.bestStreak}`}
          >
            <Flame
              className={cn(
                "size-3.5",
                habit.currentStreak > 0 && "fill-primary/25",
              )}
              aria-hidden
            />
            <span
              key={habit.currentStreak}
              className={cn(
                "text-sm leading-none font-semibold",
                habit.currentStreak > 0 && "animate-pop",
              )}
            >
              {habit.currentStreak}
            </span>
          </span>
          <span className="text-[11px] leading-none text-muted-foreground">
            best {habit.bestStreak}
          </span>
          <span className="sr-only">
            {habit.currentStreak === 0
              ? "No current streak."
              : `Current streak ${habit.currentStreak} days.`}{" "}
            Best streak {habit.bestStreak} days.
          </span>
        </div>

        <div className="col-span-2 col-start-1 row-start-2 flex min-w-0 flex-wrap items-center gap-1.5 sm:col-span-1 sm:col-start-4 sm:row-start-1 sm:flex-nowrap sm:justify-end">
          {times.map((time) => {
            const clock = formatClockTime(time);
            const on = checked.includes(clock);
            return (
              <button
                key={`${clock}-${on}`}
                type="button"
                disabled={!habit.scheduledToday || busy}
                aria-pressed={on}
                aria-label={
                  on
                    ? `Undo ${clock} check-off for ${habit.name}`
                    : `${clock}${habit.scheduledToday ? "" : " (rest day)"}`
                }
                onClick={() => onToggleTime(time, on)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] leading-none font-medium tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none disabled:cursor-default disabled:opacity-40",
                  on
                    ? "animate-pop bg-primary text-primary-foreground hover:bg-primary/85"
                    : "border border-border bg-foreground/[0.035] text-foreground/85 hover:border-primary/50 hover:bg-primary/10 hover:text-foreground",
                )}
              >
                {on ? (
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                ) : (
                  <span
                    aria-hidden
                    className="size-2 rounded-full border border-current opacity-50"
                  />
                )}
                {clock}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          aria-label={
            expanded
              ? `Hide details for ${habit.name}`
              : `Show details for ${habit.name}`
          }
          className="col-start-3 row-start-1 grid size-7 shrink-0 place-items-center justify-self-end rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none sm:col-start-5 sm:row-start-1"
        >
          <ChevronDown
            className={cn(
              "size-4 transition-transform duration-200",
              expanded && "rotate-180",
            )}
            aria-hidden
          />
        </button>
      </div>

      {expanded ? (
        <div className="animate-reveal border-t border-border/70 px-3.5 pt-3 pb-3 sm:px-4">
          <HabitHistory days={habit.history} kind="good" today={today} />
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onUndoToday}
              disabled={habit.todaysCheckedTimes.length === 0}
              className={btnGhost}
            >
              <Undo2 className="size-3.5" aria-hidden />
              Undo today
            </button>
            <span className="flex-1" />
            <button type="button" onClick={onEdit} className={btnGhost}>
              <Pencil className="size-3.5" aria-hidden />
              Edit
            </button>
            <button type="button" onClick={onDelete} className={btnGhostDanger}>
              <Trash2 className="size-3.5" aria-hidden />
              Delete
            </button>
          </div>
        </div>
      ) : null}
    </li>
  );
}

export default GoodHabitRow;
