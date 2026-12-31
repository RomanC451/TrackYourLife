import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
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

function prefersReducedMotion() {
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  );
}

const LONG_PRESS_MS = 420;
const MOVE_THRESHOLD_PX = 8;
const PULL_EXPAND_PX = 28;
const EXPAND_MS = 280;
const FADE_IN_MS = 420;
const FADE_OUT_MS = 140;
const COLLAPSE_MS = 220;
const EXPAND_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const SHAPE_TRANSITION_PROPS = [
  "width",
  "height",
  "border-top-left-radius",
  "border-top-right-radius",
  "border-bottom-right-radius",
  "border-bottom-left-radius",
] as const;

type DockPhase = "collapsed" | "expanding" | "open" | "closing";

type ShellRadii = {
  topLeft: string;
  topRight: string;
  bottomRight: string;
  bottomLeft: string;
};

const COLLAPSED_SHELL_RADII: ShellRadii = {
  topLeft: "9999px",
  topRight: "0px",
  bottomRight: "0px",
  bottomLeft: "9999px",
};

function shellShapeTransition(durationMs: number) {
  return SHAPE_TRANSITION_PROPS.map(
    (property) => `${property} ${durationMs}ms ${EXPAND_EASE}`,
  ).join(", ");
}

function parseRadiusPx(value: string) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function readShellRadii(shell: HTMLElement): ShellRadii {
  const style = getComputedStyle(shell);
  const width = shell.offsetWidth;
  const height = shell.offsetHeight;
  let topLeft = parseRadiusPx(style.borderTopLeftRadius || "0px");
  let topRight = parseRadiusPx(style.borderTopRightRadius || "0px");
  let bottomRight = parseRadiusPx(style.borderBottomRightRadius || "0px");
  let bottomLeft = parseRadiusPx(style.borderBottomLeftRadius || "0px");

  // `rounded-full` computes to a huge length. Use the CSS overlap scale so
  // the morph starts from the pill radius that is actually painted.
  const scale = Math.min(
    1,
    topLeft + topRight > 0 && width > 0 ? width / (topLeft + topRight) : 1,
    bottomLeft + bottomRight > 0 && width > 0
      ? width / (bottomLeft + bottomRight)
      : 1,
    topLeft + bottomLeft > 0 && height > 0
      ? height / (topLeft + bottomLeft)
      : 1,
    topRight + bottomRight > 0 && height > 0
      ? height / (topRight + bottomRight)
      : 1,
  );

  topLeft *= scale;
  topRight *= scale;
  bottomRight *= scale;
  bottomLeft *= scale;

  return {
    topLeft: `${topLeft}px`,
    topRight: `${topRight}px`,
    bottomRight: `${bottomRight}px`,
    bottomLeft: `${bottomLeft}px`,
  };
}

function applyShellRadii(shell: HTMLElement, radii: ShellRadii) {
  shell.style.borderTopLeftRadius = radii.topLeft;
  shell.style.borderTopRightRadius = radii.topRight;
  shell.style.borderBottomRightRadius = radii.bottomRight;
  shell.style.borderBottomLeftRadius = radii.bottomLeft;
}

function clearShellRadii(shell: HTMLElement) {
  shell.style.borderTopLeftRadius = "";
  shell.style.borderTopRightRadius = "";
  shell.style.borderBottomRightRadius = "";
  shell.style.borderBottomLeftRadius = "";
}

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
  const [phase, setPhase] = useState<DockPhase>("collapsed");
  const [contentShown, setContentShown] = useState(false);
  const [dragging, setDragging] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const collapsedSizeRef = useRef({ width: 56, height: 72 });
  const collapsedRadiiRef = useRef<ShellRadii>(COLLAPSED_SHELL_RADII);
  const expandedRadiiRef = useRef<ShellRadii | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const startRef = useRef<{ x: number; y: number; topPct: number } | null>(
    null,
  );
  const movedRef = useRef(false);
  const longPressTimerRef = useRef<number | null>(null);
  const animTimerRef = useRef<number | null>(null);
  const longPressedRef = useRef(false);
  const dragModeRef = useRef<"none" | "vertical" | "pull">("none");
  const suppressClickRef = useRef(false);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const menuOpen = phase !== "collapsed";
  const showMenu = phase !== "collapsed";

  const persist = useCallback((nextSide: PracticeDockSide, nextTop: number) => {
    const top = clampDockTopPct(nextTop);
    setSide(nextSide);
    setTopPct(top);
    writePracticeDockPosition({ side: nextSide, topPct: top });
  }, []);

  const clearAnimTimer = () => {
    if (animTimerRef.current != null) {
      window.clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
  };

  const clearShellMotion = () => {
    const shell = shellRef.current;
    if (!shell) {
      return;
    }
    shell.style.transition = "";
    shell.style.width = "";
    shell.style.height = "";
    shell.style.overflow = "";
    clearShellRadii(shell);
  };

  const openMenu = () => {
    if (phaseRef.current === "expanding" || phaseRef.current === "open") {
      return;
    }
    const shell = shellRef.current;
    if (shell && phaseRef.current === "collapsed") {
      const rect = shell.getBoundingClientRect();
      collapsedSizeRef.current = { width: rect.width, height: rect.height };
      collapsedRadiiRef.current = readShellRadii(shell);
    }
    clearAnimTimer();
    if (prefersReducedMotion()) {
      clearShellMotion();
      setContentShown(true);
      setPhase("open");
      return;
    }
    setContentShown(false);
    setPhase("expanding");
  };

  const closeMenu = useCallback(() => {
    if (phaseRef.current === "collapsed" || phaseRef.current === "closing") {
      return;
    }
    clearAnimTimer();
    if (prefersReducedMotion()) {
      clearShellMotion();
      setContentShown(false);
      setPhase("collapsed");
      return;
    }
    setContentShown(false);
    setPhase("closing");
  }, []);

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current != null) {
        window.clearTimeout(longPressTimerRef.current);
      }
      if (animTimerRef.current != null) {
        window.clearTimeout(animTimerRef.current);
      }
    };
  }, []);

  useLayoutEffect(() => {
    if (phase !== "collapsed") {
      return;
    }
    const shell = shellRef.current;
    if (!shell) {
      return;
    }
    clearShellMotion();
    const rect = shell.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      collapsedSizeRef.current = { width: rect.width, height: rect.height };
    }
    collapsedRadiiRef.current = readShellRadii(shell);
  }, [phase, side]);

  useLayoutEffect(() => {
    if (phase !== "expanding") {
      return;
    }
    const shell = shellRef.current;
    if (!shell) {
      return;
    }

    const from = collapsedSizeRef.current;
    const fromRadii = collapsedRadiiRef.current;
    shell.style.transition = "none";
    shell.style.overflow = "hidden";
    // Keep the collapsed pill corners while the expanded class is already on,
    // then morph radius on the same timeline as width and height.
    applyShellRadii(shell, fromRadii);
    shell.style.width = "max-content";
    shell.style.height = "auto";
    const target = { width: shell.offsetWidth, height: shell.offsetHeight };
    clearShellRadii(shell);
    const toRadii = readShellRadii(shell);
    expandedRadiiRef.current = toRadii;
    applyShellRadii(shell, fromRadii);
    shell.style.width = `${from.width}px`;
    shell.style.height = `${from.height}px`;
    void shell.offsetWidth;
    // Start size and corner morph in the same frame.
    shell.style.transition = shellShapeTransition(EXPAND_MS);
    shell.style.width = `${target.width}px`;
    shell.style.height = `${target.height}px`;
    applyShellRadii(shell, toRadii);

    clearAnimTimer();
    animTimerRef.current = window.setTimeout(() => {
      shell.style.transition = "";
      shell.style.width = "";
      shell.style.height = "";
      shell.style.overflow = "";
      clearShellRadii(shell);
      setPhase("open");
      setContentShown(true);
      animTimerRef.current = null;
    }, EXPAND_MS);

    return () => {
      clearAnimTimer();
    };
  }, [phase]);

  useLayoutEffect(() => {
    if (phase !== "closing") {
      return;
    }
    const shell = shellRef.current;
    if (!shell) {
      return;
    }

    clearAnimTimer();
    animTimerRef.current = window.setTimeout(() => {
      const from = shell.getBoundingClientRect();
      const to = collapsedSizeRef.current;
      const fromRadii = expandedRadiiRef.current ?? readShellRadii(shell);
      const toRadii = collapsedRadiiRef.current;
      shell.style.transition = "none";
      shell.style.overflow = "hidden";
      shell.style.width = `${from.width}px`;
      shell.style.height = `${from.height}px`;
      applyShellRadii(shell, fromRadii);
      void shell.offsetWidth;
      // Start size and corner morph in the same frame.
      shell.style.transition = shellShapeTransition(COLLAPSE_MS);
      shell.style.width = `${to.width}px`;
      shell.style.height = `${to.height}px`;
      applyShellRadii(shell, toRadii);

      animTimerRef.current = window.setTimeout(() => {
        setPhase("collapsed");
        animTimerRef.current = null;
      }, COLLAPSE_MS);
    }, FADE_OUT_MS);

    return () => {
      clearAnimTimer();
    };
  }, [phase]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };
    const onPointerDownOutside = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) {
        return;
      }
      closeMenu();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDownOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDownOutside);
    };
  }, [menuOpen, closeMenu]);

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
      openMenu();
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
        openMenu();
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
      phase === "collapsed" &&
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
        openMenu();
      }}
    >
      <div
        ref={shellRef}
        className={cn(
          "relative flex items-stretch bg-primary text-primary-foreground shadow-lg",
          side === "right"
            ? menuOpen
              ? "rounded-l-2xl border border-r-0"
              : "rounded-l-full border border-r-0"
            : menuOpen
              ? "rounded-r-2xl border border-l-0"
              : "rounded-r-full border border-l-0",
          menuOpen ? "w-max max-w-[calc(100vw-1.5rem)]" : "w-14",
        )}
      >
        {showMenu ? (
          <div
            className={cn(
              "flex w-max max-w-[calc(100vw-1.5rem)] flex-col gap-1.5 px-2.5 py-2 transition-opacity ease-out",
              contentShown
                ? "opacity-100"
                : "pointer-events-none opacity-0",
            )}
            style={{
              transitionDuration: contentShown
                ? `${FADE_IN_MS}ms`
                : `${FADE_OUT_MS}ms`,
            }}
          >
            <button
              type="button"
              className="w-max max-w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="Practice timer"
              title={song.songName}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation();
                closeMenu();
              }}
            >
              <span className="flex w-max max-w-full items-baseline gap-2">
                <span className="text-sm font-medium leading-tight whitespace-nowrap">
                  {song.songName}
                </span>
                <span className="shrink-0 font-mono text-[11px] leading-none tabular-nums">
                  {formatElapsed(elapsedSeconds)}
                </span>
              </span>
              <span className="block text-xs whitespace-nowrap text-primary-foreground/80">
                {song.artistName}
              </span>
            </button>
            <div className="flex w-max items-center gap-1.5 self-center">
              <button
                type="button"
                className={actionButtonClassName}
                aria-label="Shuffle"
                title="Shuffle"
                disabled={shuffleDisabled}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  onShuffle();
                  closeMenu();
                }}
              >
                <Shuffle className="size-5" aria-hidden />
              </button>
              <button
                type="button"
                className={actionButtonClassName}
                aria-label="Finish practice session"
                title="Finish practice session"
                disabled={finishDisabled}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  onFinish();
                  closeMenu();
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
