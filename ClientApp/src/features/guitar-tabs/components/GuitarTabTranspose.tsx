import { Button } from "@/components/ui/button";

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
        label="Tr"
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
          <Button
            type="button"
            size="sm"
            variant={useFlats ? "default" : "ghost"}
            className={
              useFlats
                ? "h-7 rounded-none border-l border-border/60 px-1.5 @max-[22rem]/practice:hidden @[28rem]/practice:h-8 @[28rem]/practice:px-2.5"
                : "h-7 rounded-none border-l border-border/60 px-1.5 hover:text-foreground @max-[22rem]/practice:hidden @[28rem]/practice:h-8 @[28rem]/practice:px-2.5"
            }
            aria-pressed={useFlats}
            aria-label="Use Flats"
            onClick={() => onUseFlatsChange(!useFlats)}
          >
            ♭
          </Button>
        }
      />
    </div>
  );
}

export default GuitarTabTranspose;
