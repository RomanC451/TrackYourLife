import { Check, Flame, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { GoodHabitDto } from "@/services/openapi";

import { goodHabitTodayProgress } from "../lib/habitProgress";
import { formatClockTime, formatScheduleDays } from "../lib/habitTime";
import HabitHistory from "./HabitHistory";

type GoodHabitCardProps = {
  habit: GoodHabitDto;
  isBusy?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onCheckOff: (time: string) => void;
  onUndoCheckOff: (time: string) => void;
  onUndoToday: () => void;
};

function GoodHabitCard({
  habit,
  isBusy = false,
  onEdit,
  onDelete,
  onCheckOff,
  onUndoCheckOff,
  onUndoToday,
}: GoodHabitCardProps) {
  const progress = goodHabitTodayProgress(habit);

  return (
    <Card
      className={cn(
        "transition-colors",
        habit.completedToday && "border-primary/40 bg-primary/5",
      )}
    >
      <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-lg">{habit.name}</CardTitle>
            {habit.completedToday ? (
              <Badge className="gap-1 rounded-full [&_svg]:size-3.5">
                <Check />
                Done today
              </Badge>
            ) : habit.scheduledToday ? (
              <Badge variant="secondary" className="rounded-full font-normal">
                {progress.remaining} left
              </Badge>
            ) : (
              <Badge variant="outline" className="rounded-full font-normal">
                Rest day
              </Badge>
            )}
          </div>
          <CardDescription>
            {formatScheduleDays(habit.weekdays)} ·{" "}
            {habit.times.map(formatClockTime).join(", ")}
          </CardDescription>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Flame className="h-4 w-4 text-primary" />
              {habit.currentStreak} day streak
            </span>
            <span className="text-muted-foreground">
              Best {habit.bestStreak}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button variant="outline" className="min-h-10" onClick={onEdit}>
            <Pencil />
            Edit
          </Button>
          <Button variant="outline" className="min-h-10" onClick={onDelete}>
            <Trash2 />
            Delete
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {habit.scheduledToday ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
              <span>
                {progress.done} of {progress.total} times checked off
              </span>
              <span>{progress.percent}%</span>
            </div>
            <Progress value={progress.percent} />
            <div className="grid gap-2 sm:grid-cols-2">
              {habit.todaysTimes.map((time) => {
                const checked = habit.todaysCheckedTimes.includes(time);
                return (
                  <button
                    key={time}
                    type="button"
                    disabled={isBusy}
                    aria-pressed={checked}
                    onClick={() =>
                      checked ? onUndoCheckOff(time) : onCheckOff(time)
                    }
                    className={cn(
                      "flex min-h-11 items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60",
                      checked
                        ? "border-primary/40 bg-primary/10"
                        : "hover:bg-muted/70",
                    )}
                  >
                    <span className="font-medium">{formatClockTime(time)}</span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5",
                        checked ? "text-primary" : "text-muted-foreground",
                      )}
                    >
                      {checked ? <Check className="h-4 w-4" /> : null}
                      {checked ? "Checked off" : "Check off"}
                    </span>
                  </button>
                );
              })}
            </div>
            {habit.todaysCheckedTimes.length > 0 ? (
              <Button
                variant="outline"
                className="min-h-10"
                disabled={isBusy}
                onClick={onUndoToday}
              >
                Undo today&apos;s check-offs
              </Button>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Not scheduled today. This rest day keeps the streak intact.
          </p>
        )}
        <HabitHistory days={habit.history} kind="good" />
      </CardContent>
    </Card>
  );
}

export default GoodHabitCard;
