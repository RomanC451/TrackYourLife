import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CircleOff, Sparkles } from "lucide-react";
import { toast } from "sonner";

import PageTitle from "@/components/common/PageTitle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { BadHabitDto, GoodHabitDto } from "@/services/openapi";

import { formatClockTime } from "../lib/habitTime";
import {
  useCheckOffHabitTimeMutation,
  useDeleteHabitMutation,
  useUndoHabitCheckOffMutation,
  useUndoLatestHabitSlipMutation,
  useUndoTodaysHabitCheckOffsMutation,
} from "../mutations/habitMutations";
import { habitsQueryOptions } from "../queries/habitsQueries";
import BadHabitCard from "./BadHabitCard";
import BadHabitDialog from "./BadHabitDialog";
import GoodHabitCard from "./GoodHabitCard";
import GoodHabitDialog from "./GoodHabitDialog";
import HabitsEmptyState from "./HabitsEmptyState";
import HabitsTodaySummary from "./HabitsTodaySummary";
import RecordSlipDialog from "./RecordSlipDialog";

type DialogState =
  | { type: "good-create" }
  | { type: "good-edit"; habit: GoodHabitDto }
  | { type: "bad-create" }
  | { type: "bad-edit"; habit: BadHabitDto }
  | { type: "slip"; habit: BadHabitDto }
  | { type: "delete"; id: string; name: string }
  | null;

function HabitsPage() {
  const query = useQuery(habitsQueryOptions.overview);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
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

  return (
    <div className="flex flex-col gap-6">
      <PageTitle title="Habits">
        <Button onClick={() => setDialog({ type: "good-create" })}>
          <Sparkles />
          Add good habit
        </Button>
        <Button
          variant="outline"
          onClick={() => setDialog({ type: "bad-create" })}
        >
          <CircleOff />
          Add bad habit
        </Button>
      </PageTitle>

      {query.isLoading ? (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-36 rounded-xl" />
            <Skeleton className="h-36 rounded-xl" />
          </div>
          <Skeleton className="h-56 rounded-xl" />
        </div>
      ) : query.isError ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load habits</AlertTitle>
          <AlertDescription className="flex flex-col gap-2">
            <p>Check your connection and try again.</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-fit"
              onClick={() => query.refetch()}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : isEmpty ? (
        <HabitsEmptyState
          onAddGood={() => setDialog({ type: "good-create" })}
          onAddBad={() => setDialog({ type: "bad-create" })}
        />
      ) : overview ? (
        <>
          <HabitsTodaySummary overview={overview} nowMs={nowMs} />

          <section className="space-y-4">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2 className="text-xl font-semibold">Good habits</h2>
                <p className="text-sm text-muted-foreground">
                  Check off each time. A day counts when every time is done.
                </p>
              </div>
            </div>
            {overview.goodHabits.length ? (
              overview.goodHabits.map((habit) => (
                <GoodHabitCard
                  key={habit.id}
                  habit={habit}
                  isBusy={checkOffBusy || undoToday.isPending}
                  onEdit={() => setDialog({ type: "good-edit", habit })}
                  onDelete={() =>
                    setDialog({
                      type: "delete",
                      id: habit.id,
                      name: habit.name,
                    })
                  }
                  onCheckOff={(time) =>
                    checkOff.mutate(
                      { id: habit.id, time },
                      {
                        onSuccess: () => {
                          const remainingAfter = habit.todaysTimes.filter(
                            (scheduledTime) =>
                              scheduledTime !== time &&
                              !habit.todaysCheckedTimes.includes(scheduledTime),
                          );
                          if (remainingAfter.length === 0) {
                            const nextStreak = habit.completedToday
                              ? habit.currentStreak
                              : habit.currentStreak + 1;
                            toast.success(
                              nextStreak > 0
                                ? `${habit.name} is done. ${nextStreak}-day streak.`
                                : `${habit.name} is done for today.`,
                            );
                          } else {
                            toast.success(
                              `${formatClockTime(time)} checked off.`,
                            );
                          }
                        },
                      },
                    )
                  }
                  onUndoCheckOff={(time) =>
                    undoCheckOff.mutate({ id: habit.id, time })
                  }
                  onUndoToday={() => undoToday.mutate(habit.id)}
                />
              ))
            ) : (
              <Card>
                <CardContent className="flex flex-col items-start gap-3 pt-6">
                  <p className="text-sm text-muted-foreground">
                    No good habits yet. Add one to start checking off times.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => setDialog({ type: "good-create" })}
                  >
                    Add good habit
                  </Button>
                </CardContent>
              </Card>
            )}
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Bad habits</h2>
              <p className="text-sm text-muted-foreground">
                The timer is a streak worth protecting. Record a slip if it
                happens.
              </p>
            </div>
            {overview.badHabits.length ? (
              overview.badHabits.map((habit) => (
                <BadHabitCard
                  key={habit.id}
                  habit={habit}
                  nowMs={nowMs}
                  isBusy={undoSlip.isPending}
                  onEdit={() => setDialog({ type: "bad-edit", habit })}
                  onDelete={() =>
                    setDialog({
                      type: "delete",
                      id: habit.id,
                      name: habit.name,
                    })
                  }
                  onRecordSlip={() => setDialog({ type: "slip", habit })}
                  onUndoSlip={() => undoSlip.mutate(habit.id)}
                />
              ))
            ) : (
              <Card>
                <CardContent className="flex flex-col items-start gap-3 pt-6">
                  <p className="text-sm text-muted-foreground">
                    No bad habits yet. Add one to start a slip-free timer.
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDialog({ type: "bad-create" })}
                  >
                    Add bad habit
                  </Button>
                </CardContent>
              </Card>
            )}
          </section>
        </>
      ) : null}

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
        <RecordSlipDialog
          habit={dialog.habit}
          onClose={() => setDialog(null)}
        />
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
              This removes the habit and its history. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (dialog?.type === "delete") {
                  deleteHabit.mutate(dialog.id);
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
