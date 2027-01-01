import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Clock, Plus, X } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { DayOfWeek, GoodHabitDto } from "@/services/openapi";

import {
  formatClockTime,
  toApiTime,
  WEEKDAYS,
  WEEKDAYS_ONLY,
  WEEKEND,
} from "../lib/habitTime";
import {
  useCreateGoodHabitMutation,
  useUpdateGoodHabitMutation,
} from "../mutations/habitMutations";
import {
  btnOutline,
  btnPrimary,
  cancelCls,
  fieldCls,
  fieldLabel,
  habitDialogClass,
  helper,
} from "./habitUi";

type GoodHabitDialogProps = {
  habit?: GoodHabitDto;
  onClose: () => void;
};

function FormError({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }
  return (
    <p role="alert" className="mt-3 text-xs font-medium text-destructive">
      {message}
    </p>
  );
}

function GoodHabitDialog({ habit, onClose }: GoodHabitDialogProps) {
  const createMutation = useCreateGoodHabitMutation();
  const updateMutation = useUpdateGoodHabitMutation();
  const [name, setName] = useState(habit?.name ?? "");
  const [weekdays, setWeekdays] = useState<DayOfWeek[]>(
    habit?.weekdays ?? [...WEEKDAYS],
  );
  const [times, setTimes] = useState<string[]>(
    habit ? habit.times.map(formatClockTime) : [],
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

  function pickDays(next: DayOfWeek[]) {
    setError(null);
    setWeekdays(next);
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

  function removeTime(value: string) {
    setTimes((current) => current.filter((item) => item !== value));
    setTimeNote(null);
  }

  function handleTimeKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      addTime(draftTime);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give the habit a name.");
      return;
    }
    if (weekdays.length === 0) {
      setError("Pick at least one weekday.");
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
      <DialogContent className={habitDialogClass}>
        <DialogHeader className="space-y-1 px-4 pt-4 pr-12 text-left sm:px-5 sm:pr-12">
          <DialogTitle className="text-base font-semibold tracking-tight text-balance">
            {isEdit ? "Edit good habit" : "New good habit"}
          </DialogTitle>
          <DialogDescription className="mt-0.5 text-[13px] leading-snug text-pretty text-muted-foreground">
            Each clock time is checked off on its own. A day counts when every
            time is done.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="px-4 pt-3 pb-4 sm:px-5 sm:pb-5"
        >
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="gh-name" className={fieldLabel}>
                Name
              </label>
              <input
                id="gh-name"
                autoFocus
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (error) {
                    setError(null);
                  }
                }}
                placeholder="e.g. Morning walk"
                maxLength={60}
                autoComplete="off"
                className={fieldCls}
                aria-invalid={error ? true : undefined}
              />
            </div>

            <fieldset className="space-y-2">
              <legend className={fieldLabel}>Repeat on</legend>
              <div className="grid grid-cols-7 gap-1.5">
                {WEEKDAYS.map((day) => {
                  const on = weekdays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleWeekday(day)}
                      className={cn(
                        "h-9 rounded-lg text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none",
                        on
                          ? "bg-primary text-primary-foreground hover:bg-primary/90"
                          : "border border-border bg-foreground/[0.03] text-muted-foreground hover:border-foreground/20 hover:text-foreground",
                      )}
                    >
                      {day.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground">
                <button
                  type="button"
                  onClick={() => pickDays([...WEEKDAYS])}
                  className="rounded px-0.5 hover:text-foreground hover:underline"
                >
                  Every day
                </button>
                <span aria-hidden className="text-muted-foreground/40">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => pickDays([...WEEKDAYS_ONLY])}
                  className="rounded px-0.5 hover:text-foreground hover:underline"
                >
                  Weekdays
                </button>
                <span aria-hidden className="text-muted-foreground/40">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => pickDays([...WEEKEND])}
                  className="rounded px-0.5 hover:text-foreground hover:underline"
                >
                  Weekends
                </button>
                <span className="ml-auto">Off days are rest days</span>
              </div>
            </fieldset>

            <div className="space-y-2">
              <label htmlFor="gh-time" className={fieldLabel}>
                Clock times
              </label>
              {times.length > 0 ? (
                <ul
                  className="flex flex-wrap gap-1.5"
                  aria-label="Added clock times"
                >
                  {times.map((time) => (
                    <li
                      key={time}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 pr-1 pl-2.5 text-[13px] font-medium tabular-nums"
                    >
                      <Clock className="size-3 text-primary" aria-hidden />
                      {time}
                      <button
                        type="button"
                        onClick={() => removeTime(time)}
                        aria-label={`Remove ${time}`}
                        className="grid size-5 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
                      >
                        <X className="size-3" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="flex gap-2">
                <input
                  id="gh-time"
                  type="time"
                  value={draftTime}
                  onChange={(event) => {
                    setDraftTime(event.target.value);
                    if (timeNote) {
                      setTimeNote(null);
                    }
                  }}
                  onKeyDown={handleTimeKey}
                  className={fieldCls}
                  aria-describedby={timeNote ? "gh-time-note" : undefined}
                />
                <button
                  type="button"
                  onClick={() => addTime(draftTime)}
                  disabled={!draftTime}
                  className={cn(btnOutline, "shrink-0")}
                >
                  <Plus className="size-3.5" aria-hidden />
                  Add
                </button>
              </div>
              {timeNote ? (
                <p
                  id="gh-time-note"
                  role="status"
                  className="text-xs font-medium text-destructive"
                >
                  {timeNote}
                </p>
              ) : (
                <p className={helper}>
                  Add every time you want to check off — for example 08:00 and
                  18:00.
                </p>
              )}
            </div>
          </div>

          <FormError message={error} />

          <footer className="mt-4 flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className={cancelCls}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={btnPrimary}
            >
              {isEdit ? "Save changes" : "Add good habit"}
            </button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default GoodHabitDialog;
