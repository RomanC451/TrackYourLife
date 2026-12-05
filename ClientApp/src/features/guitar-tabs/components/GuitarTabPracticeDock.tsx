import { Link, useLocation } from "@tanstack/react-router";
import { Guitar, Shuffle, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { PracticeSong } from "../lib/practiceSession";

function formatElapsed(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function GuitarTabPracticeDock({
  sourceLabel,
  song,
  elapsedSeconds,
  onNext,
  onEnd,
}: {
  sourceLabel: string;
  song: PracticeSong;
  elapsedSeconds: number;
  onNext: () => void;
  onEnd: () => void;
}) {
  const location = useLocation();
  const searchUrl =
    typeof location.search === "object" &&
    location.search != null &&
    "url" in location.search
      ? String((location.search as { url?: string }).url ?? "")
      : "";
  const onCurrentTab =
    location.pathname === "/guitar-tabs/tab" && searchUrl === song.tabUrl;

  return (
    <div
      className={cn(
        "fixed right-4 bottom-20 z-70 flex max-w-[min(22rem,calc(100vw-2rem))] flex-col gap-2",
        "rounded-md border bg-background/95 p-3 shadow-lg backdrop-blur",
      )}
      role="region"
      aria-label="Practice session"
    >
      <div className="flex items-start gap-2">
        <div className="mt-0.5 rounded-md bg-primary/15 p-1.5 text-primary">
          <Guitar className="size-4" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium tracking-wide text-primary uppercase">
            Practice · {sourceLabel}
          </p>
          {onCurrentTab ? (
            <p className="truncate text-sm font-medium">{song.songName}</p>
          ) : (
            <Link
              to="/guitar-tabs/tab"
              search={{ url: song.tabUrl }}
              className="block truncate text-sm font-medium hover:underline"
            >
              {song.songName}
            </Link>
          )}
          <p className="truncate text-xs text-muted-foreground">
            {song.artistName}
            {" · "}
            <span className="font-mono tabular-nums">
              {formatElapsed(elapsedSeconds)}
            </span>
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          className="min-w-0 flex-1 gap-1.5"
          onClick={onNext}
        >
          <Shuffle className="size-3.5" aria-hidden />
          Next random song
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="gap-1.5"
          onClick={onEnd}
        >
          <X className="size-3.5" aria-hidden />
          End
        </Button>
      </div>
    </div>
  );
}

export default GuitarTabPracticeDock;
