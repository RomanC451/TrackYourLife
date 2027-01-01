import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import type { BadHabitDto, GoodHabitDto } from "@/services/openapi";

import {
  useCheckOffHabitTimeMutation,
  useDeleteHabitMutation,
  useUndoHabitCheckOffMutation,
  useUndoLatestHabitSlipMutation,
  useUndoTodaysHabitCheckOffsMutation,
} from "../mutations/habitMutations";
import { habitsQueryOptions } from "../queries/habitsQueries";
import {
  formatClockTime,
  formatSlipTimer,
  formatUtcInLocal,
} from "../lib/habitTime";
import BadHabitDialog from "./BadHabitDialog";
import GoodHabitDialog from "./GoodHabitDialog";
import HabitHistory from "./HabitHistory";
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

  return (
    <div className="flex flex-col gap-6">
      <PageTitle title="Habits">
        <Button onClick={() => setDialog({ type: "good-create" })}>
          Add good habit
        </Button>
        <Button
          variant="outline"
          onClick={() => setDialog({ type: "bad-create" })}
        >
          Add bad habit
        </Button>
      </PageTitle>

      {query.isLoading ? (
        <p className="text-muted-foreground">Loading habits…</p>
      ) : query.isError ? (
        <p className="text-destructive">Could not load habits.</p>
      ) : isEmpty ? (
        <Card>
          <CardContent className="space-y-4 pt-6">
            <p>No habits yet. Add a good habit to check off, or a bad habit to time.</p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setDialog({ type: "good-create" })}>
                Add first good habit
              </Button>
              <Button
                variant="outline"
                onClick={() => setDialog({ type: "bad-create" })}
              >
                Add first bad habit
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Good habits</h2>
            {overview?.goodHabits.length ? (
              overview.goodHabits.map((habit) => (
                <Card key={habit.id}>
                  <CardHeader className="flex flex-row items-start justify-between gap-3">
                    <div>
                      <CardTitle>{habit.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Current streak {habit.currentStreak} · Best streak{" "}
                        {habit.bestStreak}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDialog({ type: "good-edit", habit })}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setDialog({
                            type: "delete",
                            id: habit.id,
                            name: habit.name,
                          })
                        }
                      >
                        Delete
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {habit.scheduledToday ? (
                      <div className="space-y-2">
                        {habit.todaysTimes.map((time) => {
                          const checked = habit.todaysCheckedTimes.includes(time);
                          return (
                            <label
                              key={time}
                              className="flex items-center gap-2 text-sm"
                            >
                              <Checkbox
                                checked={checked}
                                onCheckedChange={(value) => {
                                  if (value === true) {
                                    checkOff.mutate({ id: habit.id, time });
                                  } else {
                                    undoCheckOff.mutate({ id: habit.id, time });
                                  }
                                }}
                              />
                              {formatClockTime(time)}
                            </label>
                          );
                        })}
                        {habit.todaysCheckedTimes.length > 0 ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => undoToday.mutate(habit.id)}
                          >
                            Undo today's check-offs
                          </Button>
                        ) : null}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Not scheduled today.
                      </p>
                    )}
                    <HabitHistory days={habit.history} kind="good" />
                  </CardContent>
                </Card>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No good habits yet.
              </p>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Bad habits</h2>
            {overview?.badHabits.length ? (
              overview.badHabits.map((habit) => (
                <Card key={habit.id}>
                  <CardHeader className="flex flex-row items-start justify-between gap-3">
                    <div>
                      <CardTitle>{habit.name}</CardTitle>
                      <p className="text-2xl font-semibold">
                        {formatSlipTimer(habit.timerStartedAtUtc, nowMs)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {habit.lastSlipAtUtc
                          ? `Last slip ${formatUtcInLocal(habit.lastSlipAtUtc)}`
                          : "Timer started when this habit was created"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDialog({ type: "bad-edit", habit })}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setDialog({
                            type: "delete",
                            id: habit.id,
                            name: habit.name,
                          })
                        }
                      >
                        Delete
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        onClick={() => setDialog({ type: "slip", habit })}
                      >
                        Record slip
                      </Button>
                      {habit.canUndoSlip ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => undoSlip.mutate(habit.id)}
                        >
                          Undo latest slip
                        </Button>
                      ) : null}
                    </div>
                    <HabitHistory days={habit.history} kind="bad" />
                  </CardContent>
                </Card>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No bad habits yet.</p>
            )}
          </section>
        </>
      )}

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
            <AlertDialogTitle>Delete {dialog?.type === "delete" ? dialog.name : "habit"}?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the habit and its history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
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
