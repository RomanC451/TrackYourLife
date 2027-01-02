import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import ReadingNoteCard from "@/features/reading/notes/components/ReadingNoteCard";

import { readingDashboardQueryOptions } from "../../queries/readingQueries";
import { BookCard, EmptyPanel } from "../../ui/ReadingCards";
import { ProgressBar } from "../../ui/ReadingDisplay";
import { formatLongDate } from "../../ui/readingDates";
import { readingPrimaryButtonClass } from "../../ui/readingUi";
import ReadingPagesChart from "./ReadingPagesChart";

function StreakSummary({
  currentStreak,
  longestStreak,
}: {
  currentStreak: number;
  longestStreak: number;
}) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-4">
      <div>
        <p className="micro-label">Current streak</p>
        <p className="mt-1 font-display text-3xl font-semibold tabular">
          {currentStreak}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {currentStreak === 1 ? "day" : "days"} in a row
        </p>
      </div>
      <div>
        <p className="micro-label">Longest streak</p>
        <p className="mt-1 font-display text-3xl font-semibold tabular">
          {longestStreak}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {longestStreak === 1 ? "day" : "days"} best
        </p>
      </div>
    </div>
  );
}

function ReadingDashboardPage() {
  const { data } = useSuspenseQuery(readingDashboardQueryOptions.dashboard);
  const today = new Date().toISOString().slice(0, 10);
  const progress = data.dailyProgress;
  const progressPercent =
    progress.hasTarget && progress.targetPages
      ? Math.min(
          100,
          Math.round((progress.pagesReadToday / progress.targetPages) * 100),
        )
      : 0;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="micro-label">Reading dashboard · {formatLongDate(today)}</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-balance">
            Your reading, at a glance.
          </h1>
        </div>
        <Link to="/reading/books/create" className={readingPrimaryButtonClass}>
          Add book
        </Link>
      </header>

      {data.activeSession && (
        <section
          aria-labelledby="active-heading"
          className="panel flex flex-wrap items-center justify-between gap-4 border-primary/30 bg-primary/[0.06] p-5"
        >
          <div>
            <p className="micro-label text-primary">Session in progress</p>
            <h2
              id="active-heading"
              className="mt-1 font-display text-2xl font-semibold tracking-tight"
            >
              {data.activeSession.bookTitle}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Started on page{" "}
              <span className="tabular">{data.activeSession.startPage}</span>
              {" · "}timer still running
            </p>
          </div>
          <Link to="/reading/ongoing-session" className={readingPrimaryButtonClass}>
            Resume session
          </Link>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="daily-goal-heading" className="panel p-6">
          <h2 id="daily-goal-heading" className="micro-label">
            Daily goal
          </h2>

          {progress.hasTarget ? (
            <>
              <div className="mt-3 flex items-end justify-between gap-3">
                <p className="font-display text-4xl font-semibold tabular">
                  {progress.pagesReadToday} / {progress.targetPages} pages
                </p>
                {progress.targetMet ? (
                  <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-primary uppercase">
                    Goal met
                  </span>
                ) : (
                  <span className="text-sm text-muted-foreground tabular">
                    {progress.remaining}{" "}
                    {progress.remaining === 1 ? "page" : "pages"} left
                  </span>
                )}
              </div>
              <ProgressBar
                percent={progressPercent}
                tone={progress.targetMet ? "accent" : "primary"}
                className="mt-4"
              />
              <p className="mt-2 text-xs text-muted-foreground tabular">
                {progressPercent}% of today&apos;s goal · only finished sessions
                count toward today
              </p>

              <StreakSummary
                currentStreak={data.streak.currentStreak}
                longestStreak={data.streak.longestStreak}
              />

              <div className="mt-6 border-t border-border pt-4">
                <Link
                  to="/reading/daily-goal"
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Daily goal
                  {progress.targetPages ? ` · ${progress.targetPages} pages` : ""}
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-balance">
                No goal set for today yet.
              </p>
              <p className="mt-2 text-sm text-muted-foreground text-pretty">
                Set a daily page goal to track today&apos;s progress and build a
                streak. A day counts toward a streak only when a goal existed for
                that date and finished sessions reached it.
              </p>
              <div className="mt-5">
                <Link to="/reading/daily-goal" className={readingPrimaryButtonClass}>
                  Daily goal
                </Link>
              </div>
              <StreakSummary
                currentStreak={data.streak.currentStreak}
                longestStreak={data.streak.longestStreak}
              />
            </>
          )}
        </section>

        <ReadingNoteCard scope="dashboard" />
      </div>

      <ReadingPagesChart />

      <section aria-labelledby="ongoing-books-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="ongoing-books-heading" className="micro-label">
              Ongoing books
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Up to five books you are reading, most recently started first.
            </p>
          </div>
          <Link
            to="/reading/books"
            className="text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            Open library
          </Link>
        </div>

        {data.recentBooks.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.recentBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <EmptyPanel title="No ongoing books.">
            Start a book from your{" "}
            <Link
              to="/reading/books"
              className="text-primary underline-offset-4 hover:underline"
            >
              library
            </Link>{" "}
            and it will show up here.
          </EmptyPanel>
        )}
      </section>
    </div>
  );
}

export default ReadingDashboardPage;
