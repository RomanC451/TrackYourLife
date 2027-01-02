import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { Skeleton } from "@/components/ui/skeleton";
import { randomReadingNoteQueryOptions } from "@/features/reading/queries/readingQueries";
import { cn } from "@/lib/utils";

import { chapterLabel } from "../../ui/ReadingDisplay";

type ReadingNoteCardProps = {
  scope: "home" | "dashboard";
  className?: string;
};

function ReadingNoteCard({ scope, className }: ReadingNoteCardProps) {
  const { data: note, isLoading } = useQuery(
    randomReadingNoteQueryOptions(scope),
  );

  if (isLoading) {
    return (
      <section className={cn("panel flex flex-col p-6", className)}>
        <div className="flex items-baseline justify-between gap-3">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-28" />
        </div>
        <div className="mt-4 space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="random-note-heading"
      className={cn("panel p-6", className)}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="random-note-heading" className="micro-label">
          From your notes
        </h2>
        {note && (
          <Link
            to="/reading/books/$bookId"
            params={{ bookId: note.bookId }}
            className="text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            Open book
          </Link>
        )}
      </div>
      <div className="mt-4">
        {note ? (
          <figure className="space-y-4">
            <blockquote className="font-display text-xl leading-snug text-foreground/95 text-pretty sm:text-2xl">
              “{note.content}”
            </blockquote>
            <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span className="text-primary">
                {chapterLabel(note.chapterTitle)}
              </span>
              <span>· {note.bookTitle}</span>
            </figcaption>
          </figure>
        ) : (
          <p className="text-sm text-muted-foreground text-pretty">
            Notes you save during a reading session will surface here — a line
            to come back to.
          </p>
        )}
      </div>
    </section>
  );
}

export default ReadingNoteCard;
