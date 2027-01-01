import { CircleOff, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

type HabitsEmptyStateProps = {
  onAddGood: () => void;
  onAddBad: () => void;
};

function HabitsEmptyState({ onAddGood, onAddBad }: HabitsEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
        <Sparkles className="h-7 w-7 text-muted-foreground" />
      </div>
      <h2 className="mb-1 text-lg font-semibold">Start with one habit</h2>
      <p className="mb-6 max-w-md text-sm text-muted-foreground">
        Check off the things you want more of, and keep a live timer on the
        things you want less of. Today&apos;s progress will show up here.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" onClick={onAddGood}>
          <Sparkles />
          Add first good habit
        </Button>
        <Button type="button" variant="outline" onClick={onAddBad}>
          <CircleOff />
          Add first bad habit
        </Button>
      </div>
    </div>
  );
}

export default HabitsEmptyState;
