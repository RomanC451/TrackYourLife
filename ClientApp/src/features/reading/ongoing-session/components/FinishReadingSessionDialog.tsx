import { useState } from "react";
import { toast } from "sonner";

import ButtonWithLoading from "@/components/ui/button-with-loading";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ReadingSessionDto } from "@/services/openapi";

import { useFinishReadingSessionMutation } from "../mutations/readingSessionMutations";
import {
  readingInputClass,
  readingLabelClass,
  readingPrimaryButtonClass,
} from "../../ui/readingUi";

type FinishReadingSessionDialogProps = {
  session: ReadingSessionDto;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  elapsedSeconds: number;
  onFinished: (suggestMarkAsFinished: boolean) => void;
};

function FinishReadingSessionDialog({
  session,
  open,
  onOpenChange,
  elapsedSeconds,
  onFinished,
}: FinishReadingSessionDialogProps) {
  const finishMutation = useFinishReadingSessionMutation();
  const [endPage, setEndPage] = useState("");

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setEndPage("");
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedEnd = Number.parseInt(endPage, 10);
    if (!Number.isFinite(parsedEnd)) {
      toast.error("Enter a valid end page.");
      return;
    }

    const result = await finishMutation.mutateAsync({
      id: session.id,
      body: {
        endPage: parsedEnd,
        durationSeconds: elapsedSeconds || undefined,
      },
    });

    setEndPage("");
    onOpenChange(false);
    onFinished(result.suggestMarkAsFinished);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-semibold tracking-tight">
            Finish session
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="finishEndPage" className={readingLabelClass}>
              End page
            </label>
            <input
              id="finishEndPage"
              type="number"
              inputMode="numeric"
              min={session.startPage}
              value={endPage}
              onChange={(e) => setEndPage(e.target.value)}
              required
              autoFocus
              className={`${readingInputClass} tabular`}
            />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Started at page {session.startPage}
            </p>
          </div>
          <DialogFooter>
            <ButtonWithLoading
              type="submit"
              isLoading={finishMutation.isPending}
              className={readingPrimaryButtonClass}
            >
              Finish session
            </ButtonWithLoading>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default FinishReadingSessionDialog;
