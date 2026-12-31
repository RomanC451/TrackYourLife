import { useCallback, useEffect, useRef, useState } from "react";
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

const LONG_PRESS_MS = 420;
const MOVE_THRESHOLD_PX = 8;
const PULL_EXPAND_PX = 28;

const actionButtonClassName =
  "flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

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
  const [expanded, setExpanded] = useState(false);
  const [dragging, setDragging] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const startRef = useRef<{ x: number; y: number; topPct: number } | null>(
    null,
  );
  const movedRef = useRef(false);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressedRef = useRef(false);
  const dragModeRef = useRef<"none" | "vertical" | "pull">("none");
  const suppressClickRef = useRef(false);

  const persist = useCallback((nextSide: PracticeDockSide, nextTop: number) => {
    const top = clampDockTopPct(nextTop);
    setSide(nextSide);
    setTopPct(top);
    writePracticeDockPosition({ side: nextSide, topPct: top });
  }, []);

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current != null) {
        window.clearTimeout(longPressTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!expanded) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setExpanded(false);
      }
    };
    const onPointerDownOutside = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) {
        return;
      }
      setExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDownOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDownOutside);
    };
  }, [expanded]);

  const clearLongPressTimer = () => {
    if (longPressTimerRef.current != null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return;
    }
    pointerIdRef.current = event.pointerId;
    startRef.current = { x: event.clientX, y: event.clientY, topPct };
    movedRef.current = false;
    longPressedRef.current = false;
    dragModeRef.current = "none";
    setDragging(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // jsdom and some browsers may not support pointer capture.
    }

    clearLongPressTimer();
    longPressTimerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      suppressClickRef.current = true;
      setExpanded(true);
    }, LONG_PRESS_MS);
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
      clearLongPressTimer();
    }

    if (dragModeRef.current === "none" && movedRef.current) {
      const pullOut =
        (side === "right" && dx < -PULL_EXPAND_PX) ||
        (side === "left" && dx > PULL_EXPAND_PX);
      if (pullOut) {
        dragModeRef.current = "pull";
        setExpanded(true);
      } else if (absDy >= absDx) {
        dragModeRef.current = "vertical";
      }
    }

    if (dragModeRef.current === "vertical") {
      const deltaPct = (dy / window.innerHeight) * 100;
      setTopPct(clampDockTopPct(startRef.current.topPct + deltaPct));
    }

    if (dragModeRef.current === "vertical" || dragModeRef.current === "pull") {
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
    if (
      pointerIdRef.current != null &&
      event.pointerId !== pointerIdRef.current
    ) {
      return;
    }
    clearLongPressTimer();
    setDragging(false);
    persist(side, topPct);

    // Pointer capture on the wrapper can swallow the button click in some
    // browsers/automation — treat a short press as open when collapsed.
    const shouldOpen =
      !expanded &&
      !movedRef.current &&
      !longPressedRef.current &&
      !suppressClickRef.current;
    if (shouldOpen) {
      suppressClickRef.current = true;
      onOpenCurrent();
    }

    pointerIdRef.current = null;
    startRef.current = null;
    dragModeRef.current = "none";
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
      onContextMenu={(event) => {
        event.preventDefault();
        suppressClickRef.current = true;
        setExpanded(true);
      }}
    >
      <div
        className={cn(
          "relative flex items-stretch bg-primary text-primary-foreground shadow-lg transition-[width,border-radius] duration-200",
          side === "right"
            ? expanded
              ? "rounded-l-2xl border border-r-0"
              : "rounded-l-full border border-r-0"
            : expanded
              ? "rounded-r-2xl border border-l-0"
              : "rounded-r-full border border-l-0",
          expanded ? "w-max max-w-[calc(100vw-1.5rem)]" : "w-14",
        )}
      >
        {expanded ? (
          <div
            className={cn(
              "flex w-max max-w-[min(12rem,calc(100vw-2rem))] flex-col items-stretch gap-1.5 px-2.5 py-2",
            )}
          >
            <button
              type="button"
              className="min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="Practice timer"
              title={song.songName}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                setExpanded(false);
              }}
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-medium leading-tight">
                  {song.songName}
                </span>
                <span className="shrink-0 font-mono text-[11px] leading-none tabular-nums">
                  {formatElapsed(elapsedSeconds)}
                </span>
              </span>
              <span className="block truncate text-xs text-primary-foreground/80">
                {song.artistName}
              </span>
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className={cn(actionButtonClassName, "h-11 w-auto min-w-11 flex-1")}
                aria-label="Shuffle"
                title="Shuffle"
                disabled={shuffleDisabled}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  onShuffle();
                  setExpanded(false);
                }}
              >
                <Shuffle className="size-5" aria-hidden />
              </button>
              <button
                type="button"
                className={cn(actionButtonClassName, "h-11 w-auto min-w-11 flex-1")}
                aria-label="Finish practice session"
                title="Finish practice session"
                disabled={finishDisabled}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  onFinish();
                  setExpanded(false);
                }}
              >
                <Check className="size-5" aria-hidden />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className={cn(
              "flex w-14 shrink-0 flex-col items-center justify-center gap-1.5 py-4",
              side === "right" ? "pl-3 pr-2" : "pl-2 pr-3",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            )}
            aria-label={`Open ${song.songName}. Hold for practice actions.`}
            title={song.songName}
            onClick={() => {
              if (suppressClickRef.current) {
                suppressClickRef.current = false;
                return;
              }
              onOpenCurrent();
            }}
          >
            <Guitar className="size-5 shrink-0" aria-hidden />
            <span className="font-mono text-[11px] leading-none tabular-nums">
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
        )}
      </div>
    </div>
  );
}

export default GuitarTabPracticeDock;
