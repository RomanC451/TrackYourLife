import { Flame } from "lucide-react";

import { cn } from "@/lib/utils";

type SummaryStripProps = {
  done: number;
  left: number;
  total: number;
  best: number;
  segments: boolean[];
};

function SummaryStrip({
  done,
  left,
  total,
  best,
  segments,
}: SummaryStripProps) {
  return (
    <section
      aria-label="Today's progress"
      className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-xl border border-border bg-card px-3.5 py-2.5 sm:flex-nowrap sm:px-4"
    >
      {total === 0 ? (
        <p className="text-[13px] text-muted-foreground">
          No check-offs scheduled today
        </p>
      ) : (
        <>
          <p className="flex shrink-0 items-baseline gap-1.5 text-[13px] text-muted-foreground tabular-nums">
            <span className="text-[15px] font-semibold text-foreground">
              {done}
            </span>{" "}
            done
          </p>
          <p className="flex shrink-0 items-baseline gap-1.5 text-[13px] text-muted-foreground tabular-nums">
            <span className="text-[15px] font-semibold text-foreground">
              {left}
            </span>{" "}
            left
          </p>
          <div
            aria-hidden
            className="hidden min-w-16 flex-1 items-center gap-1 sm:flex"
          >
            {segments.map((filled, index) => (
              <span
                key={index}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  filled ? "bg-primary" : "bg-foreground/[0.09]",
                )}
              />
            ))}
          </div>
        </>
      )}

      <p
        className="ml-auto flex shrink-0 items-center gap-1.5 text-[13px] text-muted-foreground"
        title="Best current streak across your good habits"
      >
        <Flame
          className={cn("size-3.5", best > 0 && "fill-primary/25 text-primary")}
        />
        <span className="sm:hidden">Best streak</span>
        <span className="hidden sm:inline">Best current streak</span>
        <span
          className={cn(
            "font-semibold tabular-nums",
            best > 0 ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {best}
        </span>
      </p>
    </section>
  );
}

export default SummaryStrip;
