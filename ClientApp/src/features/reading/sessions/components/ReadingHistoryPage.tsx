import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { readingSessionsQueryOptions } from "../../queries/readingQueries";
import { EmptyPanel } from "../../ui/ReadingCards";
import { formatDuration, formatLongDate } from "../../ui/readingDates";
import { readingPrimaryButtonClass } from "../../ui/readingUi";

function ReadingHistoryPage() {
  const { data } = useSuspenseQuery(readingSessionsQueryOptions.history);

  return (
    <div className="space-y-6">
      <header>
        <p className="micro-label">Session history</p>
        <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-balance">
          Finished sessions.
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Newest session date first. Open a session to change its date, end page,
          duration, or notes.
        </p>
      </header>

      {data.length === 0 ? (
        <EmptyPanel title="No finished sessions yet.">
          <p>Finish a timed reading session and it will be kept here.</p>
          <Link to="/reading/books" className={`${readingPrimaryButtonClass} mt-4`}>
            Go to library
          </Link>
        </EmptyPanel>
      ) : (
        <ul className="space-y-3">
          {data.map((session) => (
            <li key={session.id} className="panel p-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-display text-base leading-snug font-semibold sm:text-lg">
                    {session.bookTitle}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                    Started page {session.startPage}
                  </span>
                </span>
                <span className="tabular shrink-0 text-xs text-muted-foreground md:w-28">
                  {session.sessionDate ? formatLongDate(session.sessionDate) : "—"}
                </span>
                <span className="tabular shrink-0 text-sm text-foreground/90 md:w-20 md:text-right">
                  {session.pagesRead ?? 0}{" "}
                  {(session.pagesRead ?? 0) === 1 ? "page" : "pages"}
                </span>
                <span className="tabular shrink-0 text-sm text-muted-foreground md:w-24 md:text-right">
                  {formatDuration(session.durationSeconds)}
                </span>
                <Link
                  to="/reading/edit/$sessionId"
                  params={{ sessionId: session.id }}
                  className="shrink-0 rounded-lg border border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  Edit
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ReadingHistoryPage;
