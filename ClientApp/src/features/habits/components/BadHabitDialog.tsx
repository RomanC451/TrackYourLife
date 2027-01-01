import { useState, type FormEvent } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { BadHabitDto } from "@/services/openapi";

import { dateTimeLocalToUtcIso, toDateTimeLocalValue } from "../lib/habitTime";
import {
  useCreateBadHabitMutation,
  useUpdateBadHabitMutation,
} from "../mutations/habitMutations";
import {
  btnPrimary,
  cancelCls,
  fieldCls,
  fieldLabel,
  habitDialogClass,
  helper,
} from "./habitUi";

type BadHabitDialogProps = {
  habit?: BadHabitDto;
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

function BadHabitDialog({ habit, onClose }: BadHabitDialogProps) {
  const createMutation = useCreateBadHabitMutation();
  const updateMutation = useUpdateBadHabitMutation();
  const [name, setName] = useState(habit?.name ?? "");
  const [lastSlip, setLastSlip] = useState("");
  const [error, setError] = useState<string | null>(null);
  const isEdit = Boolean(habit);
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give the habit a name.");
      return;
    }

    if (habit) {
      await updateMutation.mutateAsync({
        id: habit.id,
        body: { name: trimmed },
      });
    } else {
      if (lastSlip) {
        const parsed = new Date(lastSlip);
        if (Number.isNaN(parsed.getTime())) {
          setError("Pick a valid date and time for the last slip.");
          return;
        }
        if (parsed.getTime() > Date.now()) {
          setError("The last slip can’t be in the future.");
          return;
        }
      }
      await createMutation.mutateAsync({
        name: trimmed,
        lastSlipAtUtc: lastSlip ? dateTimeLocalToUtcIso(lastSlip) : undefined,
      });
    }
    onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={habitDialogClass}>
        <DialogHeader className="space-y-1 px-4 pt-4 pr-12 text-left sm:px-5 sm:pr-12">
          <DialogTitle className="text-base font-semibold tracking-tight text-balance">
            {isEdit ? "Edit bad habit" : "New bad habit"}
          </DialogTitle>
          {isEdit ? (
            <DialogDescription className="sr-only">
              Rename this bad habit.
            </DialogDescription>
          ) : (
            <DialogDescription className="mt-0.5 text-[13px] leading-snug text-pretty text-muted-foreground">
              A live timer counts up from the last slip. Recording a slip resets
              it.
            </DialogDescription>
          )}
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="px-4 pt-3 pb-4 sm:px-5 sm:pb-5"
        >
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="bh-name" className={fieldLabel}>
                Name
              </label>
              <input
                id="bh-name"
                autoFocus
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (error) {
                    setError(null);
                  }
                }}
                placeholder="e.g. Nail biting"
                maxLength={60}
                autoComplete="off"
                className={fieldCls}
                aria-invalid={error ? true : undefined}
              />
            </div>

            {!isEdit ? (
              <div className="space-y-1.5">
                <label htmlFor="bh-slip" className={fieldLabel}>
                  Last slip{" "}
                  <span className="font-normal text-muted-foreground/70">
                    (optional)
                  </span>
                </label>
                <input
                  id="bh-slip"
                  type="datetime-local"
                  value={lastSlip}
                  max={toDateTimeLocalValue(new Date())}
                  onChange={(event) => {
                    setLastSlip(event.target.value);
                    if (error) {
                      setError(null);
                    }
                  }}
                  className={fieldCls}
                />
                <p className={helper}>
                  Leave empty and the timer starts now. Already stopped earlier?
                  Enter when the last slip happened — it can be before today.
                </p>
              </div>
            ) : null}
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
              {isEdit ? "Save name" : "Add bad habit"}
            </button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default BadHabitDialog;
