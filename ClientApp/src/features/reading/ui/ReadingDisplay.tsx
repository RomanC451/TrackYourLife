import { BookStatus } from "@/services/openapi";
import { cn } from "@/lib/utils";

export const STATUS_LABEL: Record<BookStatus, string> = {
  [BookStatus.NotStarted]: "Not started",
  [BookStatus.Ongoing]: "Ongoing",
  [BookStatus.Finished]: "Finished",
};

export function StatusBadge({
  status,
  className,
}: {
  status: BookStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase",
        status === BookStatus.Ongoing &&
          "border-primary/40 bg-primary/10 text-primary",
        status === BookStatus.Finished &&
          "border-primary/30 bg-secondary text-foreground",
        status === BookStatus.NotStarted && "border-border text-muted-foreground",
        className,
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

export function progressPercent(currentPage: number, totalPages: number): number {
  if (totalPages <= 0) return 0;
  return Math.min(100, Math.round((currentPage / totalPages) * 100));
}

export function ProgressBar({
  percent,
  className,
  tone = "primary",
}: {
  percent: number;
  className?: string;
  tone?: "primary" | "accent";
}) {
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-secondary", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width]",
          tone === "accent" ? "bg-primary" : "bg-primary",
        )}
        style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
      />
    </div>
  );
}

export function chapterLabel(chapterTitle: string | null | undefined): string {
  const title = (chapterTitle ?? "").trim();
  return title || "Uncategorized";
}

export function StarRating({ rating }: { rating: number }) {
  return (
    <span
      className="inline-flex items-center gap-1 text-primary"
      aria-label={`Rated ${rating} out of 5`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <svg
          key={index}
          aria-hidden
          viewBox="0 0 20 20"
          className="size-3.5"
          fill={index < rating ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.3"
        >
          <path d="M10 2.6l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4L5.5 16.4l.9-5L2.8 7.9l5-.7L10 2.6z" />
        </svg>
      ))}
    </span>
  );
}
