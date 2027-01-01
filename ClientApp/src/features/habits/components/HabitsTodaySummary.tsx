import { Flame, ShieldCheck, Target } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { HabitsOverviewDto } from "@/services/openapi";

import { todayHabitsProgress } from "../lib/habitProgress";
import { getSlipTimerParts } from "../lib/habitTime";

type HabitsTodaySummaryProps = {
  overview: HabitsOverviewDto;
  nowMs: number;
};

function HabitsTodaySummary({ overview, nowMs }: HabitsTodaySummaryProps) {
  const progress = todayHabitsProgress(overview);
  const slipFreeDays = overview.badHabits.map(
    (habit) => getSlipTimerParts(habit.timerStartedAtUtc, nowMs).days,
  );
  const longestSlipFree = slipFreeDays.reduce(
    (best, days) => Math.max(best, days),
    0,
  );
  const allGoodDone =
    progress.scheduledCount > 0 && progress.remainingHabits === 0;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-sm font-medium">
            Today&apos;s progress
          </CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="space-y-3">
          {overview.goodHabits.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Add a good habit to track today&apos;s check-offs.
            </p>
          ) : progress.scheduledCount === 0 ? (
            <p className="text-sm text-muted-foreground">
              No good habits are scheduled today. Rest days do not break a
              streak.
            </p>
          ) : (
            <>
              <p className="text-3xl font-semibold tracking-tight">
                {progress.doneTimes}{" "}
                <span className="text-base font-normal text-muted-foreground">
                  / {progress.totalTimes} check-offs done
                </span>
              </p>
              <Progress value={progress.percent} />
              <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                <span>
                  {allGoodDone
                    ? "All scheduled habits are done"
                    : `${progress.remainingTimes} check-off${progress.remainingTimes === 1 ? "" : "s"} left · ${progress.completedCount}/${progress.scheduledCount} habits complete`}
                </span>
                <span>{progress.percent}%</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-sm font-medium">Streaks</CardTitle>
          <Flame className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-3xl font-semibold tracking-tight">
            {progress.bestCurrentStreak}{" "}
            <span className="text-base font-normal text-muted-foreground">
              {progress.bestCurrentStreak === 1 ? "day" : "days"}
            </span>
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span>
              {overview.badHabits.length === 0
                ? "Best current good-habit streak"
                : `Longest slip-free timer: ${longestSlipFree} ${longestSlipFree === 1 ? "day" : "days"}`}
            </span>
            <Badge
              variant="secondary"
              className="gap-1 rounded-full font-normal [&_svg]:size-3.5"
            >
              {allGoodDone ? (
                <>
                  <ShieldCheck />
                  On a roll
                </>
              ) : (
                "Keep going"
              )}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default HabitsTodaySummary;
