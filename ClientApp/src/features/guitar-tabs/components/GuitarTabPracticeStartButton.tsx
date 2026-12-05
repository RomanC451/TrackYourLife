import { Shuffle } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useGuitarTabPractice } from "../context/GuitarTabPracticeHostProvider";
import type { SavedGuitarTab } from "../api/guitarTabsApi";
import type { PracticeSource } from "../lib/practiceSession";

function GuitarTabPracticeStartButton({
  source,
  songs,
  disabled,
}: {
  source: PracticeSource;
  songs: SavedGuitarTab[];
  disabled?: boolean;
}) {
  const { start } = useGuitarTabPractice();

  return (
    <Button
      type="button"
      variant="outline"
      className="gap-2"
      disabled={disabled || songs.length === 0}
      onClick={() => {
        void start(source, songs);
      }}
    >
      <Shuffle className="size-4" />
      Practice
    </Button>
  );
}

export default GuitarTabPracticeStartButton;
