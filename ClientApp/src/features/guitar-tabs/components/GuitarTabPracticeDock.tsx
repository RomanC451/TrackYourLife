import { useCallback, useRef, useState } from "react";
import { Check, Guitar, Shuffle } from "lucide-react";

import { cn } from "@/lib/utils";

import type { PracticeSong } from "../lib/practiceSession";
import {
  clampDockTopPct,
  readPracticeDockPosition,
  writePracticeDockPosition,
  type PracticeDockSide,
} from "../lib/practiceDockPosition";

function formatElapsed(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

const MOVE_THRESHOLD_PX = 8;

const actionButtonClassName =
  "flex size-11 shrink-0 items-center justify-center rounded-full text-primary-foreground hover:bg-primary-foreground/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

function GuitarTabPracticeDock({
  song,
  elapsedSeconds,
  isRunning,
  onOpenCurrent,
  onShuffle,
  onFinish,
  shuffleDisabled,
  finishDisabled,
}: {
  song: PracticeSong;
  elapsedSeconds: number;
  isRunning: boolean;
  onOpenCurrent: () => void;
  onShuffle: () => void;
  onFinish: () => void;
  shuffleDisabled?: boolean;
  finishDisabled?: boolean;
}) {
  const [side, setSide] = useState<PracticeDockSide>(
    () => readPracticeDockPosition().side,
  );
  const [topPct, setTopPct] = useState(
    () => readPracticeDockPosition().topPct,
  );
  const [dragging, setDragging] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const startRef = useRef<{ x: number; y: number; topPct: number } | null>(
    null,
  );
  const movedRef = useRef(false);
  const suppressClickRef = useRef(false);

  const persist = useCallback((nextSide: PracticeDockSide, nextTop: number) => {
    const top = clampDockTopPct(nextTop);
    setSide(nextSide);
    setTopPct(top);
    writePracticeDockPosition({ side: nextSide, topPct: top });
  }, []);

  const isActionTarget = (target: EventTarget | null) =>
    target instanceof Element && target.closest("[data-dock-action]") != null;

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || isActionTarget(event.target)) {
      return;
    }
    pointerIdRef.current = event.pointerId;
    startRef.current = { x: event.clientX, y: event.clientY, topPct };
    movedRef.current = false;
    setDragging(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // jsdom and some browsers may not support pointer capture.
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (
      pointerIdRef.current != null &&
      event.pointerId !== pointerIdRef.current
    ) {
      return;
    }
    if (startRef.current == null) {
      return;
    }

    const dx = event.clientX - startRef.current.x;
    const dy = event.clientY - startRef.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (
      !movedRef.current &&
      (absDx > MOVE_THRESHOLD_PX || absDy > MOVE_THRESHOLD_PX)
    ) {
      movedRef.current = true;
      suppressClickRef.current = true;
    }

    if (movedRef.current) {
      const deltaPct = (dy / window.innerHeight) * 100;
      setTopPct(clampDockTopPct(startRef.current.topPct + deltaPct));

      const nearLeft = event.clientX < window.innerWidth * 0.35;
      const nearRight = event.clientX > window.innerWidth * 0.65;
      if (nearLeft && side !== "left") {
        setSide("left");
      } else if (nearRight && side !== "right") {
        setSide("right");
      }
    }
  };

  const endPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isActionTarget(event.target) && pointerIdRef.current == null) {
      return;
    }
    if (
      pointerIdRef.current != null &&
      event.pointerId !== pointerIdRef.current
    ) {
      return;
    }
    setDragging(false);
    persist(side, topPct);

    // Pointer capture on the wrapper can swallow the button click in some
    // browsers/automation — treat a short press as open when it wasn't a drag.
    const shouldOpen = !movedRef.current && !suppressClickRef.current;
    if (shouldOpen) {
      suppressClickRef.current = true;
      onOpenCurrent();
    }

    pointerIdRef.current = null;
    startRef.current = null;
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "fixed z-70 touch-none select-none",
        side === "right" ? "right-0" : "left-0",
        dragging ? "cursor-grabbing" : "cursor-grab",
      )}
      style={{ top: `${topPct}%`, transform: "translateY(-50%)" }}
      role="region"
      aria-label="Practice session"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
    >
      <div
        className={cn(
          "relative flex w-16 flex-col items-center gap-1 bg-primary py-3 text-primary-foreground shadow-lg",
          side === "right"
            ? "rounded-l-2xl border border-r-0"
            : "rounded-r-2xl border border-l-0",
        )}
      >
        <button
          type="button"
          className={cn(
            "flex w-full flex-col items-center justify-center gap-1.5 px-2 py-1",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          )}
          aria-label={`Open ${song.songName}`}
          title={song.songName}
          onClick={() => {
            if (suppressClickRef.current) {
              suppressClickRef.current = false;
              return;
            }
            onOpenCurrent();
          }}
        >
          <Guitar className="size-6 shrink-0" aria-hidden />
          <span className="font-mono text-xs leading-none tabular-nums">
            {formatElapsed(elapsedSeconds)}
          </span>
          {isRunning ? (
            <span
              className={cn(
                "absolute top-3 h-2 w-2 rounded-full bg-primary-foreground/90",
                side === "right" ? "right-2" : "left-2",
              )}
              aria-hidden
            />
          ) : null}
        </button>

        <button
          type="button"
          data-dock-action=""
          className={actionButtonClassName}
          aria-label="Shuffle"
          title="Shuffle"
          disabled={shuffleDisabled}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onShuffle();
          }}
        >
          <Shuffle className="size-6" aria-hidden />
        </button>

        <button
          type="button"
          data-dock-action=""
          className={actionButtonClassName}
          aria-label="Finish practice session"
          title="Finish practice session"
          disabled={finishDisabled}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onFinish();
          }}
        >
          <Check className="size-6" aria-hidden />
        </button>
      </div>
    </div>
  );
}

export default GuitarTabPracticeDock;
