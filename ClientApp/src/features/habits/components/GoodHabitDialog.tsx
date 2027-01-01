import { useState } from "react";
import { Clock, Plus, X } from "lucide-react";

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
import type { DayOfWeek, GoodHabitDto } from "@/services/openapi";

import {
  useCreateGoodHabitMutation,
  useUpdateGoodHabitMutation,
} from "../mutations/habitMutations";
import {
  formatClockTime,
  toApiTime,
  WEEKDAYS,
  WEEKDAYS_ONLY,
  WEEKEND,
} from "../lib/habitTime";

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
  const [draftTime, setDraftTime] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [timeNote, setTimeNote] = useState<string | null>(null);

  const isEdit = Boolean(habit);
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  function toggleWeekday(day: DayOfWeek) {
    setError(null);
    setWeekdays((current) =>
      current.includes(day)
        ? current.filter((item) => item !== day)
        : [...current, day],
    );
  }

  function addTime(value: string) {
    if (!value) {
      return false;
    }
    if (times.includes(value)) {
      setTimeNote(`${value} is already on the list.`);
      return false;
    }
    setTimes((current) => [...current, value].sort());
    setDraftTime("");
    setTimeNote(null);
    setError(null);
    return true;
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

    let finalTimes = times;
    if (draftTime) {
      if (finalTimes.includes(draftTime)) {
        setError(`${draftTime} is already on the list.`);
        return;
      }
      finalTimes = [...finalTimes, draftTime].sort();
    }
    if (finalTimes.length === 0) {
      setError("Add at least one clock time.");
      return;
    }
    if (new Set(finalTimes).size !== finalTimes.length) {
      setError("Each clock time can be used only once.");
      return;
    }

    const body = {
      name: trimmed,
      weekdays,
      times: finalTimes.map(toApiTime),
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
      <DialogContent className="max-h-[85vh] max-w-md overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit good habit" : "Add good habit"}</DialogTitle>
          <DialogDescription>
            Each clock time is checked off on its own. A day counts when every
            time is done.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="good-habit-name">Name</Label>
            <Input
              id="good-habit-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) {
                  setError(null);
                }
              }}
              placeholder="e.g. Morning walk"
              autoFocus
            />
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Weekdays</legend>
            <div className="grid grid-cols-7 gap-1.5">
              {WEEKDAYS.map((day) => {
                const on = weekdays.includes(day);
                return (
                  <Button
                    key={day}
                    type="button"
                    size="sm"
                    variant={on ? "default" : "outline"}
                    aria-pressed={on}
                    onClick={() => toggleWeekday(day)}
                    className="h-9 px-0 text-xs"
                  >
                    {day.slice(0, 3)}
                  </Button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
              <button
                type="button"
                onClick={() => setWeekdays([...WEEKDAYS])}
                className="hover:text-foreground hover:underline"
              >
                Every day
              </button>
              <span aria-hidden>·</span>
              <button
                type="button"
                onClick={() => setWeekdays([...WEEKDAYS_ONLY])}
                className="hover:text-foreground hover:underline"
              >
                Weekdays
              </button>
              <span aria-hidden>·</span>
              <button
                type="button"
                onClick={() => setWeekdays([...WEEKEND])}
                className="hover:text-foreground hover:underline"
              >
                Weekends
              </button>
            </div>
          </fieldset>
          <div className="space-y-2">
            <Label htmlFor="good-habit-time">Clock times</Label>
            {times.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5" aria-label="Added clock times">
                {times.map((time) => (
                  <li
                    key={time}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 pl-2.5 pr-1 text-sm font-medium tabular-nums"
                  >
                    <Clock className="size-3 text-primary" aria-hidden />
                    {time}
                    <button
                      type="button"
                      onClick={() =>
                        setTimes((current) =>
                          current.filter((item) => item !== time),
                        )
                      }
                      aria-label={`Remove ${time}`}
                      className="grid size-5 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    >
                      <X className="size-3" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="flex gap-2">
              <Input
                id="good-habit-time"
                type="time"
                value={draftTime}
                onChange={(event) => {
                  setDraftTime(event.target.value);
                  if (timeNote) {
                    setTimeNote(null);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addTime(draftTime);
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                disabled={!draftTime}
                onClick={() => addTime(draftTime)}
              >
                <Plus />
                Add
              </Button>
            </div>
            {timeNote ? (
              <p role="status" className="text-sm text-destructive">
                {timeNote}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Add every time you want to check off — for example 08:00 and
                18:00.
              </p>
            )}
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
