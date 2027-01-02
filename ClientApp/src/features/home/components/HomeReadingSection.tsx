import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import HomeSection from "@/features/home/components/HomeSection";
import ReadingNoteCard from "@/features/reading/notes/components/ReadingNoteCard";
import {
  readingDashboardQueryOptions,
  readingSessionsQueryOptions,
} from "@/features/reading/queries/readingQueries";
import { ProgressBar } from "@/features/reading/ui/ReadingDisplay";
import {
  readingGhostButtonClass,
  readingPrimaryButtonClass,
} from "@/features/reading/ui/readingUi";

function HomeReadingSection() {
  const activeQuery = useQuery(readingSessionsQueryOptions.active);
  const dashboardQuery = useQuery(readingDashboardQueryOptions.dashboard);

  const progress = dashboardQuery.data?.dailyProgress;
  const streak = dashboardQuery.data?.streak;
  const progressPercent =
    progress?.hasTarget && progress.targetPages
      ? Math.min(
          100,
          Math.round((progress.pagesReadToday / progress.targetPages) * 100),
        )
      : 0;

  return (
    <HomeSection
      title="Reading"
      description="Daily reading progress and sessions"
      action={
        <Link to="/reading/dashboard" className={readingGhostButtonClass}>
          Open dashboard
        </Link>
      }
    >
      {activeQuery.data ? (
        <section className="panel relative overflow-hidden p-6">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-20 right-0 h-56 w-56 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.12),transparent_65%)]"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="micro-label">Session in progress</p>
              <p className="mt-2 font-display text-2xl font-semibold tracking-tight">
                {activeQuery.data.bookTitle}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Session in progress from page {activeQuery.data.startPage}
              </p>
            </div>
            <Link
              to="/reading/ongoing-session"
              className={readingPrimaryButtonClass}
            >
              Resume
            </Link>
          </div>
        </section>
      ) : (
        <section className="panel p-6">
          {progress?.hasTarget ? (
            <>
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="tabular">
                  Today: {progress.pagesReadToday}/{progress.targetPages} pages
                </span>
                <span className="tabular">
                  Streak: {streak?.currentStreak ?? 0}
                </span>
              </div>
              <ProgressBar percent={progressPercent} className="mt-3" />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Set a daily reading goal on the dashboard.
            </p>
          )}
        </section>
      )}

      <ReadingNoteCard scope="home" className="mt-4" />
    </HomeSection>
  );
}

export default HomeReadingSection;
