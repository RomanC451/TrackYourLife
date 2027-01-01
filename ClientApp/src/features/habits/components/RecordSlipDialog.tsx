import { useState, type FormEvent } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { BadHabitDto } from "@/services/openapi";

import {
  dateTimeLocalToUtcIso,
  formatUtcInLocal,
  toDateTimeLocalValue,
} from "../lib/habitTime";
import { useRecordHabitSlipMutation } from "../mutations/habitMutations";
import {
  btnPrimary,
  cancelCls,
  fieldCls,
  fieldLabel,
  habitDialogClass,
  helper,
} from "./habitUi";

type RecordSlipDialogProps = {
  habit: BadHabitDto;
  onClose: () => void;
};

function RecordSlipDialog({ habit, onClose }: RecordSlipDialogProps) {
  const mutation = useRecordHabitSlipMutation();
  const [slippedAt, setSlippedAt] = useState(toDateTimeLocalValue(new Date()));
  const [error, setError] = useState<string | null>(null);
  const min = toDateTimeLocalValue(new Date(habit.createdOnUtc));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const currentMinute = toDateTimeLocalValue(new Date());
    const parsed = new Date(slippedAt);
    if (Number.isNaN(parsed.getTime())) {
      setError("Pick a date and time for the slip.");
      return;
    }
    if (parsed.getTime() > Date.now()) {
      setError("That time is in the future. Pick a time up to now.");
      return;
    }
    if (parsed.getTime() < new Date(habit.createdOnUtc).getTime()) {
      setError(
        `Slips are logged from when you started tracking: ${formatUtcInLocal(habit.createdOnUtc)} or later.`,
      );
      return;
    }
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
      <DialogContent className={habitDialogClass}>
        <DialogHeader className="space-y-1 px-4 pt-4 pr-12 text-left sm:px-5 sm:pr-12">
          <DialogTitle className="text-base font-semibold tracking-tight text-balance">
            Record a slip for “{habit.name}”
          </DialogTitle>
          <DialogDescription className="mt-0.5 text-[13px] leading-snug text-pretty text-muted-foreground">
            The timer restarts from the slip time.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="px-4 pt-3 pb-4 sm:px-5 sm:pb-5"
        >
          <div className="space-y-1.5">
            <label htmlFor="rs-time" className={fieldLabel}>
              When did it happen?
            </label>
            <input
              id="rs-time"
              autoFocus
              type="datetime-local"
              min={min}
              max={toDateTimeLocalValue(new Date())}
              value={slippedAt}
              onChange={(event) => {
                setSlippedAt(event.target.value);
                if (error) {
                  setError(null);
                }
              }}
              className={fieldCls}
              aria-invalid={error ? true : undefined}
            />
            <p className={helper}>
              Defaults to now. You can pick any time from{" "}
              {formatUtcInLocal(habit.createdOnUtc)} up to now.
            </p>
          </div>

          {error ? (
            <p
              role="alert"
              className="mt-3 text-xs font-medium text-destructive"
            >
              {error}
            </p>
          ) : null}

          <footer className="mt-4 flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className={cancelCls}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className={btnPrimary}
            >
              Record slip
            </button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default RecordSlipDialog;
