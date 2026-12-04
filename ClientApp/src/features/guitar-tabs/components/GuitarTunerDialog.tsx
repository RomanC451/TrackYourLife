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
  triggerLabel = "Tune",
  triggerVariant = "outline",
  triggerSize = "sm",
  triggerClassName,
}: {
  tuningNotes?: string | null;
  tuningName?: string | null;
  capo?: number | null;
  triggerLabel?: string;
  triggerVariant?: "default" | "outline" | "secondary" | "ghost";
  triggerSize?: "default" | "sm" | "lg" | "icon";
  triggerClassName?: string;
}) {
  const tuningLabel =
    tuningName != null && tuningName.trim().length > 0 && tuningName !== "Standard"
      ? tuningName
      : tuningNotes;
  const descriptionParts = [
    tuningLabel ? `Open strings: ${tuningNotes ?? tuningLabel}` : null,
    capo != null ? `Capo ${capo}` : null,
  ].filter((part): part is string => part != null);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant={triggerVariant}
          size={triggerSize}
          className={triggerClassName}
        >
          <AudioLines />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Tuner</DialogTitle>
          <DialogDescription>
            {descriptionParts.length > 0
              ? `Tune to this tab. ${descriptionParts.join(" · ")}`
              : "Listen and tune each open string."}
          </DialogDescription>
        </DialogHeader>
        <GuitarTuner
          tabTuningNotes={tuningNotes}
          tabTuningName={tuningName}
          className="py-2"
        />
      </DialogContent>
    </Dialog>
  );
}

export default GuitarTunerDialog;
