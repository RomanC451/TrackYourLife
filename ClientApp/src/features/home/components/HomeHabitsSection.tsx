import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import HomeSection from "@/features/home/components/HomeSection";
import { formatClockTime, formatSlipTimer } from "@/features/habits/lib/habitTime";
import { habitsQueryOptions } from "@/features/habits/queries/habitsQueries";

function HomeHabitsSection() {
  const query = useQuery(habitsQueryOptions.home);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const data = query.data;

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
              <p className="font-medium">Still to check off</p>
              {data.remainingGoodHabits.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No good-habit check-offs left today.
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {data.remainingGoodHabits.map((habit) => (
                    <li key={habit.id}>
                      <span className="font-medium">{habit.name}</span>
                      {": "}
                      {habit.remainingTimes.map(formatClockTime).join(", ")}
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
                <ul className="space-y-2 text-sm">
                  {data.badHabits.map((habit) => (
                    <li key={habit.id} className="flex justify-between gap-3">
                      <span className="font-medium">{habit.name}</span>
                      <span>{formatSlipTimer(habit.timerStartedAtUtc, nowMs)}</span>
                    </li>
                  ))}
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
