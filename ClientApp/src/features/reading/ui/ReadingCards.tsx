import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import type { BookDto } from "@/services/openapi";
import { BookStatus } from "@/services/openapi";

import { formatLongDate } from "./readingDates";
import {
  ProgressBar,
  StarRating,
  StatusBadge,
  progressPercent,
} from "./ReadingDisplay";

export function EmptyPanel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-border px-5 py-8 text-center">
      <p className="font-display text-lg text-foreground">{title}</p>
      <div className="mt-1 text-sm text-muted-foreground text-pretty">{children}</div>
    </div>
  );
}

export function BookCard({ book }: { book: BookDto }) {
  const percent = progressPercent(book.currentPage, book.totalPages);
  const pagesLeft = Math.max(0, book.totalPages - book.currentPage);

  return (
    <Link
      to="/reading/books/$bookId"
      params={{ bookId: book.id }}
      aria-label={book.title}
      className="panel group flex flex-col gap-3 p-4 transition-colors hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-lg leading-snug font-semibold text-balance group-hover:text-primary">
            {book.title}
          </h3>
          <p className="mt-0.5 text-sm text-muted-foreground">{book.author}</p>
        </div>
        <StatusBadge status={book.status} />
      </div>

      <div className="mt-auto space-y-2">
        {book.status === BookStatus.NotStarted ? (
          <p className="tabular text-xs text-muted-foreground">{book.totalPages} pages</p>
        ) : (
          <>
            <div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
              <span className="tabular">
                Page {book.currentPage} of {book.totalPages}
              </span>
              <span className="tabular">{percent}%</span>
            </div>
            <ProgressBar percent={percent} />
            {book.status === BookStatus.Ongoing ? (
              <p className="tabular text-xs text-muted-foreground">
                {pagesLeft} pages left
              </p>
            ) : book.rating ? (
              <div className="flex items-center justify-between gap-2">
                <StarRating rating={book.rating} />
                {book.finishDate && (
                  <span className="tabular text-xs text-muted-foreground">
                    {formatLongDate(book.finishDate)}
                  </span>
                )}
              </div>
            ) : null}
          </>
        )}
      </div>
    </Link>
  );
}
