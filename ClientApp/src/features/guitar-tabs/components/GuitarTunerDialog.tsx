import { AudioLines } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import GuitarTuner from "./GuitarTuner";

function GuitarTunerDialog({
  tuningNotes,
  tuningName,
  capo,
}: {
  tuningNotes?: string | null;
  tuningName?: string | null;
  capo?: number | null;
}) {
  const named =
    tuningName != null && tuningName.trim().length > 0
      ? tuningName.trim()
      : null;
  const title =
    named && named !== "Standard"
      ? `Tune · ${named}`
      : tuningNotes
        ? `Tune · ${tuningNotes}`
        : "Tune";
  const ariaLabel =
    named && named !== "Standard"
      ? `Tune to ${named}`
      : tuningNotes
        ? `Tune to ${tuningNotes}`
        : "Tune";
  const descriptionParts = [
    tuningNotes ? `Open strings ${tuningNotes}` : null,
    capo != null ? `Capo ${capo}` : null,
  ].filter((part): part is string => part != null);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" aria-label={ariaLabel}>
          <AudioLines />
          Tune
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {descriptionParts.length > 0
              ? `Match the open strings for this tab. ${descriptionParts.join(" · ")}`
              : "Listen and tune each open string."}
          </DialogDescription>
        </DialogHeader>
        <GuitarTuner
          tabTuningNotes={tuningNotes}
          tabTuningName={tuningName}
          compact
          className="max-w-none"
        />
      </DialogContent>
    </Dialog>
  );
}

export default GuitarTunerDialog;
