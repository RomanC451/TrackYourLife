import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DayOfWeek, GoodHabitDto } from "@/services/openapi";

import {
  useCreateGoodHabitMutation,
  useUpdateGoodHabitMutation,
} from "../mutations/habitMutations";
import { formatClockTime, toApiTime, WEEKDAYS } from "../lib/habitTime";

type GoodHabitDialogProps = {
  habit?: GoodHabitDto;
  onClose: () => void;
};

function GoodHabitDialog({ habit, onClose }: GoodHabitDialogProps) {
  const createMutation = useCreateGoodHabitMutation();
  const updateMutation = useUpdateGoodHabitMutation();
  const [name, setName] = useState(habit?.name ?? "");
  const [weekdays, setWeekdays] = useState<DayOfWeek[]>(
    habit?.weekdays ?? [...WEEKDAYS],
  );
  const [times, setTimes] = useState<string[]>(
    habit?.times.map(formatClockTime) ?? ["08:00"],
  );
  const [error, setError] = useState<string | null>(null);

  const isEdit = Boolean(habit);
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  function toggleWeekday(day: DayOfWeek, checked: boolean) {
    setWeekdays((current) =>
      checked ? [...current, day] : current.filter((item) => item !== day),
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Name is required.");
      return;
    }
    if (weekdays.length === 0) {
      setError("Choose at least one weekday.");
      return;
    }
    if (times.length === 0 || times.some((time) => !time)) {
      setError("Add at least one clock time.");
      return;
    }
    if (new Set(times).size !== times.length) {
      setError("Each clock time can be used only once.");
      return;
    }

    const body = {
      name: trimmed,
      weekdays,
      times: times.map(toApiTime),
    };

    if (habit) {
      await updateMutation.mutateAsync({ id: habit.id, body });
    } else {
      await createMutation.mutateAsync(body);
    }
    onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit good habit" : "Add good habit"}</DialogTitle>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="good-habit-name">Name</Label>
            <Input
              id="good-habit-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoFocus
            />
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Weekdays</legend>
            <div className="flex flex-wrap gap-3">
              {WEEKDAYS.map((day) => (
                <label key={day} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={weekdays.includes(day)}
                    onCheckedChange={(checked) =>
                      toggleWeekday(day, checked === true)
                    }
                  />
                  {day.slice(0, 3)}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="space-y-2">
            <Label>Clock times</Label>
            {times.map((time, index) => (
              <div key={`${time}-${index}`} className="flex gap-2">
                <Input
                  type="time"
                  value={time}
                  onChange={(event) =>
                    setTimes((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index ? event.target.value : item,
                      ),
                    )
                  }
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setTimes((current) =>
                      current.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                >
                  Remove
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => setTimes((current) => [...current, "12:00"])}
            >
              Add time
            </Button>
          </div>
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

export default GoodHabitDialog;
