import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Check, Shield } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  formatClockTime,
  formatSlipTimer,
  getSlipTimerParts,
  slipFreeStatusLabel,
} from "@/features/habits/lib/habitTime";
import { habitsQueryOptions } from "@/features/habits/queries/habitsQueries";
import HomeSection from "@/features/home/components/HomeSection";

function HomeHabitsSection() {
  const query = useQuery(habitsQueryOptions.home);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const data = query.data;
  const remainingCount = data?.remainingGoodHabits.reduce(
    (sum, habit) => sum + habit.remainingTimes.length,
    0,
  );

  return (
    <HomeSection
      title="Habits"
      description="Today's remaining check-offs and bad-habit timers"
      action={
        <Button variant="outline" size="sm" asChild>
          <Link to="/habits">Open habits</Link>
        </Button>
      }
    >
      {query.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading habits…</p>
      ) : !data?.timeZoneId ? (
        <Card>
          <CardContent className="pt-6 text-sm text-muted-foreground">
            Open Habits once to save your timezone and start tracking.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 @3xl/page-card:grid-cols-2">
          <Card>
            <CardContent className="space-y-3 pt-6">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium">Still to check off</p>
                {remainingCount === 0 ? (
                  <Badge
                    variant="secondary"
                    className="gap-1 rounded-full font-normal [&_svg]:size-3.5"
                  >
                    <Check />
                    All done
                  </Badge>
                ) : (
                  <Badge variant="outline" className="rounded-full font-normal">
                    {remainingCount} left
                  </Badge>
                )}
              </div>
              {data.remainingGoodHabits.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No good-habit check-offs left today.
                </p>
              ) : (
                <ul className="space-y-3 text-sm">
                  {data.remainingGoodHabits.map((habit) => (
                    <li key={habit.id} className="space-y-1.5">
                      <p className="font-medium">{habit.name}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {habit.remainingTimes.map((time) => (
                          <span
                            key={time}
                            className="rounded-md border bg-muted/50 px-2 py-1 text-xs"
                          >
                            {formatClockTime(time)}
                          </span>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-3 pt-6">
              <p className="font-medium">Bad habits</p>
              {data.badHabits.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No bad habits yet.
                </p>
              ) : (
                <ul className="space-y-3 text-sm">
                  {data.badHabits.map((habit) => {
                    const parts = getSlipTimerParts(
                      habit.timerStartedAtUtc,
                      nowMs,
                    );
                    return (
                      <li
                        key={habit.id}
                        className="flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-medium">{habit.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {slipFreeStatusLabel(parts)}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                          <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                          {formatSlipTimer(habit.timerStartedAtUtc, nowMs)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </HomeSection>
  );
}

export default HomeHabitsSection;
