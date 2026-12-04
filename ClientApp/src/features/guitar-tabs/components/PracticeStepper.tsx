import type { HTMLAttributes, ReactNode } from "react";
import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function PracticeStepper({
  label,
  ariaLabel = label,
  value,
  valueText,
  displayValue = valueText,
  min,
  max,
  onDecrease,
  onIncrease,
  decreaseLabel,
  increaseLabel,
  className,
  trailing,
  ...props
}: {
  label: string;
  ariaLabel?: string;
  value: number;
  valueText: string;
  displayValue?: string;
  min: number;
  max: number;
  onDecrease: () => void;
  onIncrease: () => void;
  decreaseLabel: string;
  increaseLabel: string;
  className?: string;
  trailing?: ReactNode;
} & Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "role">) {
  return (
    <div
      {...props}
      role="spinbutton"
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      tabIndex={0}
      className={cn(
        "inline-flex h-8 items-stretch overflow-hidden rounded-lg border border-border/70 bg-muted/45 shadow-sm",
        className,
      )}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        if (event.defaultPrevented) {
          return;
        }
        if (event.key === "ArrowUp" || event.key === "ArrowRight") {
          event.preventDefault();
          onIncrease();
        }
        if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
          event.preventDefault();
          onDecrease();
        }
      }}
    >
      <span className="flex items-center border-r border-border/60 px-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        {label}
      </span>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="size-8 shrink-0 rounded-none"
        aria-label={decreaseLabel}
        disabled={value <= min}
        onClick={onDecrease}
      >
        <Minus />
      </Button>
      <span className="flex min-w-10 items-center justify-center px-1 text-sm tabular-nums">
        {displayValue}
      </span>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="size-8 shrink-0 rounded-none"
        aria-label={increaseLabel}
        disabled={value >= max}
        onClick={onIncrease}
      >
        <Plus />
      </Button>
      {trailing}
    </div>
  );
}

export default PracticeStepper;
