import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { changeTranspose } from "../lib/transposeChord";
import PracticeStepper from "./PracticeStepper";

function GuitarTabTranspose({
  semitones,
  useFlats,
  onSemitonesChange,
  onUseFlatsChange,
}: {
  semitones: number;
  useFlats: boolean;
  onSemitonesChange: (semitones: number) => void;
  onUseFlatsChange: (useFlats: boolean) => void;
}) {
  const adjust = (direction: -1 | 1) => {
    onSemitonesChange(changeTranspose(semitones, direction));
  };

  return (
    <div className="shrink-0" data-transpose="">
      <PracticeStepper
        label="Transpose"
        ariaLabel="Transpose"
        value={semitones}
        valueText={`Tr. ${semitones}`}
        displayValue={String(semitones)}
        min={-11}
        max={11}
        onDecrease={() => adjust(-1)}
        onIncrease={() => adjust(1)}
        decreaseLabel="Transpose Down"
        increaseLabel="Transpose Up"
        trailing={
          <TooltipProvider delayDuration={400}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  variant={useFlats ? "default" : "ghost"}
                  className={
                    useFlats
                      ? "h-8 rounded-none border-l border-border/60 px-2.5"
                      : "h-8 rounded-none border-l border-border/60 px-2.5 hover:text-foreground"
                  }
                  aria-pressed={useFlats}
                  aria-label="Use Flats"
                  onClick={() => onUseFlatsChange(!useFlats)}
                >
                  ♭
                </Button>
              </TooltipTrigger>
              <TooltipContent>Use flat note names</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        }
      />
    </div>
  );
}

export default GuitarTabTranspose;
