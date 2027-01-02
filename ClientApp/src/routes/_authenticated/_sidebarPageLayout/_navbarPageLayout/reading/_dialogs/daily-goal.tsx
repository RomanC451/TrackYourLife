import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import ButtonWithLoading from "@/components/ui/button-with-loading";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import useSetReadingDailyGoalMutation from "@/features/reading/goals/mutations/useSetReadingDailyGoalMutation";
import { readingDailyGoalQueryOptions } from "@/features/reading/goals/queries/readingDailyGoalQuery";
import {
  readingChipActiveClass,
  readingChipClass,
  readingChipIdleClass,
  readingGhostButtonClass,
  readingPrimaryButtonClass,
} from "@/features/reading/ui/readingUi";
import useNavigateBackOrDefault from "@/hooks/useNavigateBackOrDefault";
import { cn } from "@/lib/utils";

const GOAL_STEP = 5;
const GOAL_MIN = 1;
const GOAL_MAX = 500;
const DEFAULT_GOAL = 30;
const GOAL_PRESETS = [20, 30, 45, 60];

const stepperButtonClass =
  "grid size-11 place-items-center rounded-full border border-border bg-secondary/60 text-foreground transition-[color,border-color,background-color,transform] hover:border-primary/50 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-95 disabled:pointer-events-none disabled:opacity-30";

function clampGoal(value: number) {
  return Math.min(GOAL_MAX, Math.max(GOAL_MIN, value));
}

export const Route = createFileRoute(
  "/_authenticated/_sidebarPageLayout/_navbarPageLayout/reading/_dialogs/daily-goal",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const navigateBack = useNavigateBackOrDefault({
    to: "/reading/dashboard",
  });

  const { data: goal, isPending: isGoalLoading } = useQuery(
    readingDailyGoalQueryOptions.current(),
  );
  const setGoalMutation = useSetReadingDailyGoalMutation();

  const [pagesGoal, setPagesGoal] = useState(DEFAULT_GOAL);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    if (goal?.value != null) {
      setPagesGoal(goal.value);
    }
  }, [goal]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);

    if (!Number.isFinite(pagesGoal) || pagesGoal < GOAL_MIN || pagesGoal > GOAL_MAX) {
      setError("Enter a number between 1 and 500.");
      return;
    }

    setGoalMutation.mutate(
      { value: pagesGoal, existingGoalId: goal?.id },
      { onSuccess: navigateBack },
    );
  };

  const lowerGoal = Math.max(GOAL_MIN, pagesGoal - GOAL_STEP);
  const upperGoal = Math.min(GOAL_MAX, pagesGoal + GOAL_STEP);
  const hasGoal = goal?.value != null;

  return (
    <Dialog open onOpenChange={(open) => !open && navigateBack()}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-sm">
        <form onSubmit={onSubmit} noValidate className="flex flex-col">
          <DialogHeader className="gap-2 px-6 pt-6">
            <DialogTitle className="font-display text-2xl leading-tight font-semibold tracking-tight text-balance">
              Daily reading goal
            </DialogTitle>
            <DialogDescription className="text-pretty">
              {hasGoal ? "Adjust your daily goal" : "Set your daily goal"}. Only
              finished sessions count toward today&apos;s goal.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center gap-6 px-6 py-8">
            <div className="flex items-center gap-7">
              <button
                type="button"
                onClick={() => setPagesGoal((value) => clampGoal(value - GOAL_STEP))}
                disabled={pagesGoal <= GOAL_MIN || isGoalLoading}
                aria-label={`Lower goal to ${lowerGoal} pages`}
                className={stepperButtonClass}
              >
                <Minus aria-hidden className="size-5" />
              </button>
              <div className="min-w-24 text-center">
                <label htmlFor="pages" className="sr-only">
                  Pages per day
                </label>
                <input
                  id="pages"
                  type="number"
                  min={GOAL_MIN}
                  max={GOAL_MAX}
                  value={pagesGoal}
                  onChange={(event) =>
                    setPagesGoal(clampGoal(Number.parseInt(event.target.value, 10) || GOAL_MIN))
                  }
                  disabled={isGoalLoading}
                  className="w-24 bg-transparent text-center font-display text-6xl leading-none font-semibold tabular outline-none"
                />
                <p className="micro-label mt-3">pages per day</p>
              </div>
              <button
                type="button"
                onClick={() => setPagesGoal((value) => clampGoal(value + GOAL_STEP))}
                disabled={pagesGoal >= GOAL_MAX || isGoalLoading}
                aria-label={`Raise goal to ${upperGoal} pages`}
                className={stepperButtonClass}
              >
                <Plus aria-hidden className="size-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {GOAL_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPagesGoal(preset)}
                  aria-pressed={pagesGoal === preset}
                  className={cn(
                    readingChipClass,
                    "tabular",
                    pagesGoal === preset
                      ? readingChipActiveClass
                      : readingChipIdleClass,
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border bg-muted/40 px-6 py-4">
            {error && <p className="text-xs text-destructive">{error}</p>}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                className={readingGhostButtonClass}
                onClick={() => navigateBack()}
              >
                Cancel
              </button>
              <ButtonWithLoading
                type="submit"
                isLoading={setGoalMutation.isPending}
                className={readingPrimaryButtonClass}
              >
                Save goal
              </ButtonWithLoading>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
