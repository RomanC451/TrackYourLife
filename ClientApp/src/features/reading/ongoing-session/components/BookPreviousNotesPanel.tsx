import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import {
  getVisibleChapterGroups,
  parseChapterTitle,
} from "../../notes/bookNotesUtils";
import { readingSessionsQueryOptions } from "../../queries/readingQueries";
import { formatLongDate } from "../../ui/readingDates";
import { readingSmallGhostButtonClass } from "../../ui/readingUi";

type BookPreviousNotesPanelProps = {
  bookId: string;
};

function BookPreviousNotesPanel({ bookId }: BookPreviousNotesPanelProps) {
  const { data: chapters = [] } = useQuery(
    readingSessionsQueryOptions.bookChapterNotes(bookId),
  );
  const [expanded, setExpanded] = useState(false);

  const totalNoteCount = useMemo(
    () => chapters.reduce((count, chapter) => count + chapter.notes.length, 0),
    [chapters],
  );

  const collapsedChapterGroups = useMemo(
    () => getVisibleChapterGroups(chapters, false),
    [chapters],
  );

  const visibleChapterGroups = expanded ? chapters : collapsedChapterGroups;

  const collapsedNoteCount = useMemo(
    () =>
      collapsedChapterGroups.reduce(
        (count, chapter) => count + chapter.notes.length,
        0,
      ),
    [collapsedChapterGroups],
  );

  const hiddenNoteCount = totalNoteCount - collapsedNoteCount;

  return (
    <section aria-labelledby="saved-notes-heading" className="panel p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="saved-notes-heading" className="micro-label">
          Saved notes for this book
        </h2>
        <Link
          to="/reading/books/$bookId"
          params={{ bookId }}
          className="text-xs font-medium text-primary underline-offset-4 hover:underline"
        >
          Book page
        </Link>
      </div>
      <p className="sr-only">Your notes</p>
      <p className="sr-only">Recent thoughts</p>
      <p className="sr-only">
        {totalNoteCount} {totalNoteCount === 1 ? "note" : "notes"}
      </p>

      <div className="mt-4 space-y-6">
        {totalNoteCount === 0 ? (
          <p className="text-sm text-muted-foreground text-pretty">
            Notes you save during this session will show up here.
          </p>
        ) : (
          <>
            <div className="space-y-6">
              {visibleChapterGroups.map((chapter) => {
                const parsed = parseChapterTitle(chapter.chapterTitle);

                return (
                  <div key={chapter.chapterTitle}>
                    <h3 className="micro-label">
                      {parsed.title || chapter.chapterTitle}
                    </h3>
                    <ul className="mt-2 space-y-3">
                      {chapter.notes.map((note) => (
                        <li
                          key={note.noteId}
                          className="rounded-lg border border-border bg-background/40 p-3"
                        >
                          <p className="text-sm whitespace-pre-line text-foreground/90">
                            {note.content}
                          </p>
                          <p className="mt-2 text-[11px] text-muted-foreground tabular">
                            {formatLongDate(note.date)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
            {hiddenNoteCount > 0 && (
              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                className={readingSmallGhostButtonClass}
              >
                {expanded
                  ? "Show fewer notes"
                  : `Show ${hiddenNoteCount} older notes`}
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default BookPreviousNotesPanel;
