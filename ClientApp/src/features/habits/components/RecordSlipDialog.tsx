import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BadHabitDto } from "@/services/openapi";

import { dateTimeLocalToUtcIso, toDateTimeLocalValue } from "../lib/habitTime";
import { useRecordHabitSlipMutation } from "../mutations/habitMutations";

type RecordSlipDialogProps = {
  habit: BadHabitDto;
  onClose: () => void;
};

function RecordSlipDialog({ habit, onClose }: RecordSlipDialogProps) {
  const mutation = useRecordHabitSlipMutation();
  const [slippedAt, setSlippedAt] = useState(toDateTimeLocalValue(new Date()));
  const [error, setError] = useState<string | null>(null);
  const min = toDateTimeLocalValue(new Date(habit.createdOnUtc));

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const currentMinute = toDateTimeLocalValue(new Date());
    try {
      await mutation.mutateAsync({
        id: habit.id,
        slippedAtUtc:
          slippedAt === currentMinute
            ? undefined
            : dateTimeLocalToUtcIso(slippedAt),
      });
      onClose();
    } catch {
      setError(
        "Could not record that slip. Choose a time from habit creation through now.",
      );
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Record a slip for {habit.name}</DialogTitle>
          <DialogDescription>
            Recording a slip restarts the timer. You can undo the latest slip if
            this was a mistake.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="slip-time">Slip time</Label>
            <Input
              id="slip-time"
              type="datetime-local"
              min={min}
              max={toDateTimeLocalValue(new Date())}
              value={slippedAt}
              onChange={(event) => setSlippedAt(event.target.value)}
            />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              Record slip
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default RecordSlipDialog;
