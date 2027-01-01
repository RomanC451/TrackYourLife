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
import {
  useCreateBadHabitMutation,
  useUpdateBadHabitMutation,
} from "../mutations/habitMutations";

type BadHabitDialogProps = {
  habit?: BadHabitDto;
  onClose: () => void;
};

function BadHabitDialog({ habit, onClose }: BadHabitDialogProps) {
  const createMutation = useCreateBadHabitMutation();
  const updateMutation = useUpdateBadHabitMutation();
  const [name, setName] = useState(habit?.name ?? "");
  const [lastSlip, setLastSlip] = useState("");
  const [error, setError] = useState<string | null>(null);
  const isEdit = Boolean(habit);
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Name is required.");
      return;
    }

    if (habit) {
      await updateMutation.mutateAsync({
        id: habit.id,
        body: { name: trimmed },
      });
    } else {
      await createMutation.mutateAsync({
        name: trimmed,
        lastSlipAtUtc: lastSlip ? dateTimeLocalToUtcIso(lastSlip) : undefined,
      });
    }
    onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit bad habit" : "Add bad habit"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Rename this habit. The slip-free timer stays as it is."
              : "The timer starts now unless you enter the last slip. A last slip can be from before this habit was created."}
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="bad-habit-name">Name</Label>
            <Input
              id="bad-habit-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Late-night scrolling"
              autoFocus
            />
          </div>
          {!isEdit ? (
            <div className="space-y-2">
              <Label htmlFor="bad-habit-last-slip">Last slip (optional)</Label>
              <Input
                id="bad-habit-last-slip"
                type="datetime-local"
                max={toDateTimeLocalValue(new Date())}
                value={lastSlip}
                onChange={(event) => setLastSlip(event.target.value)}
              />
              <p className="text-sm text-muted-foreground">
                Leave empty to start the timer now.
              </p>
            </div>
          ) : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isEdit ? "Save" : "Add habit"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default BadHabitDialog;
