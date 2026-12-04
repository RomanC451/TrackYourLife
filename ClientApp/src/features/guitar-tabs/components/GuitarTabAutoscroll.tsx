import { useEffect, useRef, useState } from "react";
import { MoreHorizontal, Pause, Play, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  resetAutoscrollAndVideo,
  stopAutoscroll,
  toggleAutoscrollControl,
  toggleFromSpace,
  useAutoscrollPlaying,
} from "../lib/playbackSession";
import { getKnownVideoDuration } from "../lib/videoDuration";
import PracticeStepper from "./PracticeStepper";

const minSpeed = 0.1;
const maxSpeed = 20;
const speedStep = 0.1;
const pixelsPerSpeedUnit = 30;

export function changeAutoscrollSpeed(speed: number, direction: -1 | 1) {
  const next = Math.round((speed + direction * speedStep) * 10) / 10;
  return Math.min(maxSpeed, Math.max(minSpeed, next));
}

export function autoscrollSpeedForSheet(distancePx: number, durationSeconds: number) {
  if (!(distancePx > 0) || !(durationSeconds > 0)) {
    return null;
  }

  const units = distancePx / durationSeconds / pixelsPerSpeedUnit;
  const rounded = Math.round(units * 10) / 10;
  return Math.min(maxSpeed, Math.max(minSpeed, rounded));
}

function speedForCurrentSheet() {
  const duration = getKnownVideoDuration();
  const sheet = document.scrollingElement;
  if (!duration || !(sheet instanceof HTMLElement)) {
    return null;
  }

  const distance = sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop;
  return autoscrollSpeedForSheet(distance, duration);
}

function alignAutoscrollButtonToTop() {
  const button = document.querySelector<HTMLElement>("[data-autoscroll-toggle]");
  const scroller = document.scrollingElement;
  if (!button || !(scroller instanceof HTMLElement)) {
    return;
  }

  const buttonTop = button.getBoundingClientRect().top + scroller.scrollTop;
  if (scroller.scrollTop < buttonTop - 1) {
    scroller.scrollTop = buttonTop;
  }
}
function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    target.isContentEditable
  );
}

function GuitarTabAutoscroll({
  speed: controlledSpeed,
  onSpeedChange,
}: {
  speed?: number;
  onSpeedChange?: (speed: number) => void;
} = {}) {
  const playing = useAutoscrollPlaying();
  const [internalSpeed, setInternalSpeed] = useState(0.2);
  const speed = controlledSpeed ?? internalSpeed;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const onSpeedChangeRef = useRef(onSpeedChange);
  onSpeedChangeRef.current = onSpeedChange;

  const applySpeed = (update: number | ((current: number) => number)) => {
    const next = typeof update === "function" ? update(speedRef.current) : update;
    speedRef.current = next;
    if (onSpeedChangeRef.current) {
      onSpeedChangeRef.current(next);
      return;
    }

    setInternalSpeed(next);
  };
  const applySpeedRef = useRef(applySpeed);
  applySpeedRef.current = applySpeed;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || isTypingTarget(event.target)) {
        return;
      }

      const target = event.target instanceof HTMLElement ? event.target : null;

      if (event.code === "Space") {
        if (event.repeat || target?.closest("[data-autoscroll-toggle]")) {
          return;
        }

        if (!toggleFromSpace()) {
          return;
        }

        event.preventDefault();
        return;
      }

      if (event.code !== "ArrowUp" && event.code !== "ArrowDown") {
        return;
      }

      if (target?.closest("[data-autoscroll-speed], [data-transpose]")) {
        return;
      }

      event.preventDefault();
      applySpeedRef.current((current) =>
        changeAutoscrollSpeed(current, event.code === "ArrowUp" ? 1 : -1),
      );
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!playing) {
      return;
    }

    alignAutoscrollButtonToTop();

    let frame = 0;
    let last = performance.now();
    let pendingPixels = 0;

    const tick = (now: number) => {
      const scroller = document.scrollingElement;
      if (!(scroller instanceof HTMLElement)) {
        return;
      }

      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      if (maxScroll > 0 && scroller.scrollTop >= maxScroll - 1) {
        stopAutoscroll();
        return;
      }

      pendingPixels += (speedRef.current * pixelsPerSpeedUnit * (now - last)) / 1000;
      last = now;
      const pixels = Math.floor(pendingPixels);
      if (pixels > 0) {
        pendingPixels -= pixels;
        scroller.scrollTop += pixels;
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [playing]);

  return (
    <div className="inline-flex h-8 shrink-0 overflow-hidden rounded-lg border border-yellow-500/25">
      <Button
        type="button"
        size="sm"
        variant="default"
        className={
          playing
            ? "h-full rounded-none bg-yellow-400 px-2 text-black shadow-none hover:bg-yellow-500 @[30rem]/practice:px-3"
            : "h-full rounded-none bg-yellow-400/85 px-2 text-black shadow-none hover:bg-yellow-400 @[30rem]/practice:px-3"
        }
        aria-pressed={playing}
        aria-label={playing ? "Pause" : "Autoscroll"}
        data-autoscroll-toggle=""
        onClick={() => toggleAutoscrollControl()}
      >
        {playing ? <Pause /> : <Play />}
        <span className="@max-[30rem]/practice:hidden">
          {playing ? "Pause" : "Autoscroll"}
        </span>
      </Button>
      <Button
        type="button"
        size="icon"
        variant="secondary"
        className="size-7 shrink-0 rounded-none border-l border-yellow-500/30 bg-yellow-400/15 text-foreground hover:bg-yellow-400/25 @[28rem]/practice:size-8"
        aria-label="Reset"
        onClick={() => resetAutoscrollAndVideo()}
      >
        <RotateCcw />
      </Button>
    </div>
  );
}

function GuitarTabSpeed({
  speed,
  onSpeedChange,
}: {
  speed: number;
  onSpeedChange: (speed: number) => void;
}) {
  const adjustSpeed = (direction: -1 | 1) => {
    onSpeedChange(changeAutoscrollSpeed(speed, direction));
  };

  const recalculateSpeed = () => {
    const next = speedForCurrentSheet();
    if (next == null) {
      return;
    }

    onSpeedChange(next);
  };

  return (
    <PracticeStepper
      label="Speed"
      value={speed}
      valueText={speed.toFixed(1)}
      min={minSpeed}
      max={maxSpeed}
      onDecrease={() => adjustSpeed(-1)}
      onIncrease={() => adjustSpeed(1)}
      decreaseLabel="Decrease speed"
      increaseLabel="Increase speed"
      data-autoscroll-speed=""
      trailing={
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-8 shrink-0 rounded-none border-l border-border/60 @max-[32rem]/practice:hidden"
              aria-label="More"
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={recalculateSpeed}>
              Recalculate speed
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    />
  );
}

export { GuitarTabSpeed };
export default GuitarTabAutoscroll;
