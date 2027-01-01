import { useRef } from "react";
import { ChevronDown, Pencil, Trash2, Undo2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { BadHabitDto } from "@/services/openapi";

import { formatUtcInLocal, slipElapsed } from "../lib/habitTime";
import HabitHistory from "./HabitHistory";
import { btnBase, btnGhost, btnGhostDanger } from "./habitUi";

type BadHabitRowProps = {
  habit: BadHabitDto;
  nowMs: number;
  today: string;
  expanded: boolean;
  onToggleExpand: () => void;
  onRecordSlip: () => void;
  onUndoSlip: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

const pad2 = (value: number) => String(value).padStart(2, "0");

function BadHabitRow({
  habit,
  nowMs,
  today,
  expanded,
  onToggleExpand,
  onRecordSlip,
  onUndoSlip,
  onEdit,
  onDelete,
}: BadHabitRowProps) {
  const timer = slipElapsed(habit.timerStartedAtUtc, nowMs);
  const lastSlip = habit.lastSlipAtUtc;
  const since = habit.timerStartedAtUtc;

  // Flash the timer only after a slip is recorded or undone, never on first paint.
  const firstSince = useRef(since);
  const flash = since !== firstSince.current;

  const timerTitle = lastSlip
    ? `Counting since your last slip on ${formatUtcInLocal(lastSlip)}`
    : "No slips yet. Counting since this habit was created";

  return (
    <li>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 px-3.5 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-x-4 sm:px-4 sm:py-2.5">
        <div className="min-w-0 sm:col-start-1 sm:row-start-1">
          <p className="truncate text-[15px] leading-tight font-medium tracking-[-0.01em]">
            {habit.name}
          </p>
          <p className="mt-1 truncate text-xs leading-none text-muted-foreground tabular-nums">
            {lastSlip
              ? `Last slip ${formatUtcInLocal(lastSlip)}`
              : "No slips yet"}
          </p>
        </div>

        <div className="col-start-2 row-start-1 flex items-center justify-end sm:col-start-3 sm:row-start-1">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={expanded}
            aria-label={
              expanded
                ? `Hide details for ${habit.name}`
                : `Show details for ${habit.name}`
            }
            className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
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

        <div className="col-span-2 col-start-1 row-start-2 flex items-center justify-between gap-3 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:justify-end sm:gap-5">
          <div className="flex min-w-0 items-center gap-2.5" title={timerTitle}>
            <span
              aria-hidden
              className="animate-pulse-soft size-1.5 shrink-0 rounded-full bg-primary"
            />
            <p
              key={since}
              className={cn(
                "font-mono text-[22px] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap tabular-nums sm:text-2xl",
                flash && "animate-timer-flash",
              )}
            >
              {timer.days}
              <span className="ml-0.5 font-sans text-xs font-medium text-muted-foreground">
                d
              </span>
              <span className="inline-block w-1.5" />
              {pad2(timer.hours)}
              <span className="ml-0.5 font-sans text-xs font-medium text-muted-foreground">
                h
              </span>
              <span className="inline-block w-1.5" />
              {pad2(timer.minutes)}
              <span className="ml-0.5 font-sans text-xs font-medium text-muted-foreground">
                m
              </span>
            </p>
            <span className="sr-only" aria-live="off">
              {`${timer.days} days, ${timer.hours} hours, ${timer.minutes} minutes ${
                lastSlip
                  ? `since the last slip on ${formatUtcInLocal(lastSlip)}`
                  : "since this habit was created"
              }`}
            </span>
          </div>

          <button
            type="button"
            onClick={onRecordSlip}
            className={cn(
              btnBase,
              "h-8 shrink-0 border border-foreground/15 bg-foreground/[0.05] px-3 text-[13px] text-foreground hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive active:translate-y-px",
            )}
          >
            Record slip
          </button>
        </div>
      </div>

      {expanded ? (
        <div className="animate-reveal border-t border-border/70 px-3.5 pt-3 pb-3 sm:px-4">
          <HabitHistory days={habit.history} kind="bad" today={today} />
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <button
              type="button"
              onClick={onUndoSlip}
              disabled={!habit.canUndoSlip}
              className={btnGhost}
            >
              <Undo2 className="size-3.5" aria-hidden />
              Undo latest slip
            </button>
            {lastSlip ? (
              <span className="text-[11px] text-muted-foreground tabular-nums max-sm:order-last max-sm:basis-full">
                Latest {formatUtcInLocal(lastSlip)}
              </span>
            ) : null}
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

export default BadHabitRow;
