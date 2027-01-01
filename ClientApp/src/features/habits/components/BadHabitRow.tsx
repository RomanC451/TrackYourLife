import { ChevronDown, Pencil, Trash2, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BadHabitDto } from "@/services/openapi";

import { formatUtcInLocal, slipElapsed } from "../lib/habitTime";
import HabitHistory from "./HabitHistory";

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
  const timerTitle = lastSlip
    ? `Counting since your last slip on ${formatUtcInLocal(lastSlip)}`
    : "No slips yet. Counting since this habit was created";

  return (
    <li>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 px-3.5 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-x-4 sm:px-4 sm:py-2.5">
        <div className="min-w-0 sm:col-start-1 sm:row-start-1">
          <p className="truncate text-[15px] font-medium leading-tight">
            {habit.name}
          </p>
          <p className="mt-1 truncate text-xs leading-none text-muted-foreground tabular-nums">
            {lastSlip ? `Last slip ${formatUtcInLocal(lastSlip)}` : "No slips yet"}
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
            className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <ChevronDown
              className={cn("size-4 transition-transform", expanded && "rotate-180")}
              aria-hidden
            />
          </button>
        </div>

        <div className="col-span-2 col-start-1 row-start-2 flex items-center justify-between gap-3 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:justify-end sm:gap-5">
          <div className="flex min-w-0 items-center gap-2.5" title={timerTitle}>
            <span
              aria-hidden
              className="size-1.5 shrink-0 animate-pulse rounded-full bg-primary"
            />
            <p className="whitespace-nowrap font-mono text-2xl font-semibold leading-none tabular-nums">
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
            <span className="sr-only">
              {`${timer.days} days, ${timer.hours} hours, ${timer.minutes} minutes ${
                lastSlip
                  ? `since the last slip on ${formatUtcInLocal(lastSlip)}`
                  : "since this habit was created"
              }`}
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRecordSlip}
            className="h-8 shrink-0"
          >
            Record slip
          </Button>
        </div>
      </div>

      {expanded ? (
        <div className="border-t px-3.5 pb-3 pt-3 sm:px-4">
          <HabitHistory days={habit.history} kind="bad" today={today} />
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onUndoSlip}
              disabled={!habit.canUndoSlip}
            >
              <Undo2 />
              Undo latest slip
            </Button>
            {lastSlip ? (
              <span className="text-xs text-muted-foreground tabular-nums max-sm:order-last max-sm:basis-full">
                Latest {formatUtcInLocal(lastSlip)}
              </span>
            ) : null}
            <span className="flex-1" />
            <Button type="button" variant="ghost" size="sm" onClick={onEdit}>
              <Pencil />
              Edit
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={onDelete}
            >
              <Trash2 />
              Delete
            </Button>
          </div>
        </div>
      ) : null}
    </li>
  );
}

export default BadHabitRow;
