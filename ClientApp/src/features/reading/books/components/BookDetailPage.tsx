import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";

import ButtonWithLoading from "@/components/ui/button-with-loading";
import { BookStatus, type BookChapterNotesGroupDto } from "@/services/openapi";

import { useStartReadingSessionMutation } from "../../ongoing-session/mutations/readingSessionMutations";
import { readingSessionsQueryOptions } from "../../queries/readingQueries";
import { booksQueryOptions } from "../queries/booksQuery";
import { EmptyPanel } from "../../ui/ReadingCards";
import {
  ProgressBar,
  StarRating,
  StatusBadge,
  progressPercent,
} from "../../ui/ReadingDisplay";
import { formatLongDate } from "../../ui/readingDates";
import {
  readingGhostButtonClass,
  readingPrimaryButtonClass,
} from "../../ui/readingUi";
import DeleteBookAlertDialog from "./booksTable/DeleteBookAlertDialog";

type BookDetailPageProps = {
  bookId: string;
};

function BookDetailPage({ bookId }: BookDetailPageProps) {
  const navigate = useNavigate();
  const { data: book } = useSuspenseQuery(booksQueryOptions.byId(bookId));
  const { data: chapterGroups } = useSuspenseQuery(
    readingSessionsQueryOptions.bookChapterNotes(bookId),
  );
  const { data: activeSession } = useSuspenseQuery(
    readingSessionsQueryOptions.active,
  );
  const startSessionMutation = useStartReadingSessionMutation();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const percent = progressPercent(book.currentPage, book.totalPages);
  const pagesLeft = Math.max(0, book.totalPages - book.currentPage);
  const readyToFinish =
    book.status === BookStatus.Ongoing && book.currentPage >= book.totalPages;
  const activeForThisBook = activeSession?.bookId === book.id;
  const activeForOtherBook =
    activeSession && !activeForThisBook ? activeSession : null;

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/reading/books"
          className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          ← Library
        </Link>
      </div>

      <header className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={book.status} />
            {readyToFinish && (
              <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-primary uppercase">
                Ready to mark finished
              </span>
            )}
          </div>
          <h1 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-tight text-balance">
            {book.title}
          </h1>
          <p className="mt-1.5 text-base text-muted-foreground">{book.author}</p>
          <p className="sr-only">
            Page {book.currentPage} of {book.totalPages}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/reading/books/edit/$bookId"
              params={{ bookId }}
              className={readingGhostButtonClass}
            >
              Edit book
            </Link>
            {activeForThisBook ? (
              <Link
                to="/reading/ongoing-session"
                className={readingPrimaryButtonClass}
              >
                Resume session
              </Link>
            ) : activeForOtherBook ? (
              <Link
                to="/reading/ongoing-session"
                className={readingGhostButtonClass}
              >
                Resume active session
              </Link>
            ) : (
              <ButtonWithLoading
                isLoading={startSessionMutation.isPending}
                className={readingPrimaryButtonClass}
                onClick={() =>
                  startSessionMutation.mutate(bookId, {
                    onSuccess: () =>
                      navigate({ to: "/reading/ongoing-session" }),
                  })
                }
              >
                Start reading
              </ButtonWithLoading>
            )}
            <button
              type="button"
              className={readingGhostButtonClass}
              onClick={() => setDeleteOpen(true)}
            >
              Delete
            </button>
          </div>

          {activeForOtherBook && (
            <p className="mt-3 max-w-lg text-sm text-muted-foreground text-pretty">
              You have an active session for{" "}
              <span className="text-foreground">
                {activeForOtherBook.bookTitle}
              </span>
              . Finish or cancel it before starting another book.
            </p>
          )}
          {readyToFinish && (
            <p className="mt-3 max-w-lg text-sm text-muted-foreground text-pretty">
              You reached the last page. Reaching it does not finish the book —{" "}
              <Link
                to="/reading/books/edit/$bookId"
                params={{ bookId }}
                className="text-primary underline-offset-4 hover:underline"
              >
                edit the book
              </Link>{" "}
              to mark it finished with a rating.
            </p>
          )}
        </div>

        <section aria-labelledby="progress-heading" className="panel p-6">
          <h2 id="progress-heading" className="micro-label">
            Progress
          </h2>
          <p className="mt-3 font-display text-4xl font-semibold tabular">
            {percent}
            <span className="ml-0.5 font-sans text-lg font-normal text-muted-foreground">
              %
            </span>
          </p>
          <ProgressBar percent={percent} className="mt-3 w-full" />
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="micro-label">Current page</dt>
              <dd className="mt-1 tabular text-foreground/90">{book.currentPage}</dd>
            </div>
            <div>
              <dt className="micro-label">Total pages</dt>
              <dd className="mt-1 tabular text-foreground/90">{book.totalPages}</dd>
            </div>
            <div>
              <dt className="micro-label">Pages left</dt>
              <dd className="mt-1 tabular text-foreground/90">{pagesLeft}</dd>
            </div>
            <div>
              <dt className="micro-label">Started</dt>
              <dd className="mt-1 text-foreground/90">
                {book.startingDate ? formatLongDate(book.startingDate) : "—"}
              </dd>
            </div>
            <div>
              <dt className="micro-label">Finished</dt>
              <dd className="mt-1 text-foreground/90">
                {book.finishDate ? formatLongDate(book.finishDate) : "—"}
              </dd>
            </div>
            <div>
              <dt className="micro-label">Rating</dt>
              <dd className="mt-1 text-foreground/90">
                {book.rating ? <StarRating rating={book.rating} /> : "—"}
              </dd>
            </div>
          </dl>
        </section>
      </header>

      <section aria-labelledby="book-notes-heading" className="space-y-4">
        <div>
          <h2 id="book-notes-heading" className="micro-label">
            Notes from this book
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Grouped by chapter, newest chapter first. Notes are edited with the
            session that saved them.
          </p>
        </div>

        {chapterGroups.length > 0 ? (
          <div className="space-y-4">
            {chapterGroups.map((chapter) => (
              <ChapterNotes key={chapter.chapterTitle} chapter={chapter} />
            ))}
          </div>
        ) : (
          <EmptyPanel title="No notes for this book yet.">
            Start a reading session and save a chapter note while you read.
          </EmptyPanel>
        )}
      </section>

      <DeleteBookAlertDialog
        book={book}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={() => navigate({ to: "/reading/books" })}
      />
    </div>
  );
}

function ChapterNotes({ chapter }: { chapter: BookChapterNotesGroupDto }) {
  return (
    <article className="panel p-5">
      <h3 className="font-display text-lg font-semibold">{chapter.chapterTitle}</h3>
      <ul className="mt-3 space-y-4">
        {chapter.notes.map((note) => (
          <li key={note.noteId} className="border-l border-primary/30 pl-4">
            <p className="text-sm whitespace-pre-line text-foreground/90">
              {note.content}
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground tabular">
              {formatLongDate(note.date)}
            </p>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default BookDetailPage;
