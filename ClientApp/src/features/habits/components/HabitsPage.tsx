import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ListChecks, Plus } from "lucide-react";

import PageTitle from "@/components/common/PageTitle";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { BadHabitDto, GoodHabitDto } from "@/services/openapi";

import {
  useCheckOffHabitTimeMutation,
  useDeleteHabitMutation,
  useUndoHabitCheckOffMutation,
  useUndoLatestHabitSlipMutation,
  useUndoTodaysHabitCheckOffsMutation,
} from "../mutations/habitMutations";
import { habitsQueryOptions } from "../queries/habitsQueries";
import { formatClockTime } from "../lib/habitTime";
import BadHabitDialog from "./BadHabitDialog";
import BadHabitRow from "./BadHabitRow";
import GoodHabitDialog from "./GoodHabitDialog";
import GoodHabitRow from "./GoodHabitRow";
import RecordSlipDialog from "./RecordSlipDialog";
import SummaryStrip from "./SummaryStrip";

type DialogState =
  | { type: "good-create" }
  | { type: "good-edit"; habit: GoodHabitDto }
  | { type: "bad-create" }
  | { type: "bad-edit"; habit: BadHabitDto }
  | { type: "slip"; habit: BadHabitDto }
  | { type: "delete"; id: string; name: string; kind: "good" | "bad" }
  | null;

function HabitsPage() {
  const query = useQuery(habitsQueryOptions.overview);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [announcement, setAnnouncement] = useState("");
  const checkOff = useCheckOffHabitTimeMutation();
  const undoCheckOff = useUndoHabitCheckOffMutation();
  const undoToday = useUndoTodaysHabitCheckOffsMutation();
  const undoSlip = useUndoLatestHabitSlipMutation();
  const deleteHabit = useDeleteHabitMutation();

  useEffect(() => {
    const interval = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const overview = query.data;
  const isEmpty =
    overview &&
    overview.goodHabits.length === 0 &&
    overview.badHabits.length === 0;
  const checkOffBusy = checkOff.isPending || undoCheckOff.isPending;

  const scheduledTimes =
    overview?.goodHabits.flatMap((habit) =>
      habit.scheduledToday ? habit.todaysTimes : [],
    ) ?? [];
  const done =
    overview?.goodHabits.reduce(
      (count, habit) =>
        count + (habit.scheduledToday ? habit.todaysCheckedTimes.length : 0),
      0,
    ) ?? 0;
  const total = scheduledTimes.length;
  const left = Math.max(0, total - done);
  const best =
    overview?.goodHabits.reduce(
      (max, habit) => Math.max(max, habit.currentStreak),
      0,
    ) ?? 0;
  const segments =
    overview?.goodHabits.flatMap((habit) => {
      if (!habit.scheduledToday) {
        return [];
      }
      const checked = new Set(habit.todaysCheckedTimes.map(formatClockTime));
      return habit.todaysTimes.map((time) =>
        checked.has(formatClockTime(time)),
      );
    }) ?? [];

  function toggleExpand(id: string) {
    setExpanded((current) => (current === id ? null : id));
  }

  function toggleTime(habit: GoodHabitDto, time: string, checked: boolean) {
    if (checked) {
      undoCheckOff.mutate(
        { id: habit.id, time },
        {
          onSuccess: () =>
            setAnnouncement(
              `${formatClockTime(time)} unchecked for ${habit.name}.`,
            ),
        },
      );
    } else {
      checkOff.mutate(
        { id: habit.id, time },
        {
          onSuccess: () =>
            setAnnouncement(
              `${formatClockTime(time)} checked off for ${habit.name}.`,
            ),
        },
      );
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageTitle title="Habits">
        <Button size="sm" onClick={() => setDialog({ type: "good-create" })}>
          <Plus />
          Add good habit
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setDialog({ type: "bad-create" })}
        >
          <Plus />
          Add bad habit
        </Button>
      </PageTitle>

      {query.isLoading ? (
        <div aria-hidden className="space-y-3">
          <Skeleton className="h-11 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      ) : query.isError ? (
        <p className="text-destructive">Could not load habits.</p>
      ) : isEmpty ? (
        <section className="rounded-xl border bg-card px-5 py-10 text-center sm:py-12">
          <span className="mx-auto grid size-11 place-items-center rounded-full bg-primary/10 text-primary">
            <ListChecks className="size-5" aria-hidden />
          </span>
          <h2 className="mt-3 text-base font-semibold">No habits yet</h2>
          <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
            Start with one small thing — a walk to check off, or a habit you
            want to leave behind.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button size="sm" onClick={() => setDialog({ type: "good-create" })}>
              <Plus />
              Add a good habit
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDialog({ type: "bad-create" })}
            >
              <Plus />
              Add a bad habit
            </Button>
          </div>
        </section>
      ) : (
        <>
          <SummaryStrip
            done={done}
            left={left}
            total={total}
            best={best}
            segments={segments}
          />

          <section aria-labelledby="good-heading">
            <div className="mb-2 flex items-baseline gap-1.5 px-1">
              <h2
                id="good-heading"
                className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground"
              >
                Good habits
              </h2>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {overview?.goodHabits.length ?? 0}
              </span>
            </div>
            <ul className="divide-y overflow-hidden rounded-xl border bg-card">
              {overview?.goodHabits.length ? (
                overview.goodHabits.map((habit) => (
                  <GoodHabitRow
                    key={habit.id}
                    habit={habit}
                    today={overview.today}
                    expanded={expanded === habit.id}
                    busy={checkOffBusy}
                    onToggleExpand={() => toggleExpand(habit.id)}
                    onToggleTime={(time, checked) =>
                      toggleTime(habit, time, checked)
                    }
                    onUndoToday={() =>
                      undoToday.mutate(habit.id, {
                        onSuccess: () =>
                          setAnnouncement(
                            `Cleared today's check-offs for ${habit.name}.`,
                          ),
                      })
                    }
                    onEdit={() => setDialog({ type: "good-edit", habit })}
                    onDelete={() =>
                      setDialog({
                        type: "delete",
                        id: habit.id,
                        name: habit.name,
                        kind: "good",
                      })
                    }
                  />
                ))
              ) : (
                <li className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm text-muted-foreground sm:px-4">
                  No good habits yet
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDialog({ type: "good-create" })}
                  >
                    <Plus />
                    Add good habit
                  </Button>
                </li>
              )}
            </ul>
          </section>

          <section aria-labelledby="bad-heading">
            <div className="mb-2 flex items-baseline gap-1.5 px-1">
              <h2
                id="bad-heading"
                className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground"
              >
                Bad habits
              </h2>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {overview?.badHabits.length ?? 0}
              </span>
            </div>
            <ul className="divide-y overflow-hidden rounded-xl border bg-card">
              {overview?.badHabits.length ? (
                overview.badHabits.map((habit) => (
                  <BadHabitRow
                    key={habit.id}
                    habit={habit}
                    nowMs={nowMs}
                    today={overview.today}
                    expanded={expanded === habit.id}
                    onToggleExpand={() => toggleExpand(habit.id)}
                    onRecordSlip={() => setDialog({ type: "slip", habit })}
                    onUndoSlip={() =>
                      undoSlip.mutate(habit.id, {
                        onSuccess: () =>
                          setAnnouncement(
                            `Latest slip undone for ${habit.name}.`,
                          ),
                      })
                    }
                    onEdit={() => setDialog({ type: "bad-edit", habit })}
                    onDelete={() =>
                      setDialog({
                        type: "delete",
                        id: habit.id,
                        name: habit.name,
                        kind: "bad",
                      })
                    }
                  />
                ))
              ) : (
                <li className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm text-muted-foreground sm:px-4">
                  No bad habits yet
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDialog({ type: "bad-create" })}
                  >
                    <Plus />
                    Add bad habit
                  </Button>
                </li>
              )}
            </ul>
          </section>
        </>
      )}

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      {dialog?.type === "good-create" ? (
        <GoodHabitDialog onClose={() => setDialog(null)} />
      ) : null}
      {dialog?.type === "good-edit" ? (
        <GoodHabitDialog habit={dialog.habit} onClose={() => setDialog(null)} />
      ) : null}
      {dialog?.type === "bad-create" ? (
        <BadHabitDialog onClose={() => setDialog(null)} />
      ) : null}
      {dialog?.type === "bad-edit" ? (
        <BadHabitDialog habit={dialog.habit} onClose={() => setDialog(null)} />
      ) : null}
      {dialog?.type === "slip" ? (
        <RecordSlipDialog habit={dialog.habit} onClose={() => setDialog(null)} />
      ) : null}
      <AlertDialog
        open={dialog?.type === "delete"}
        onOpenChange={(open) => !open && setDialog(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {dialog?.type === "delete" ? dialog.name : "habit"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {dialog?.type === "delete" && dialog.kind === "good"
                ? "This removes the habit, its streaks, and its check-off history."
                : "This removes the habit and its slip history."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (dialog?.type === "delete") {
                  deleteHabit.mutate(dialog.id);
                  if (expanded === dialog.id) {
                    setExpanded(null);
                  }
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default HabitsPage;
