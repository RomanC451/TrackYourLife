import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import ButtonWithLoading from "@/components/ui/button-with-loading";

import BookPreviousNotesPanel from "./BookPreviousNotesPanel";
import FinishReadingSessionDialog from "./FinishReadingSessionDialog";
import { useReadingTimer } from "../context/ReadingTimerContext";
import {
  useAddReadingSessionNoteMutation,
  useCancelReadingSessionMutation,
} from "../mutations/readingSessionMutations";
import {
  getNewestNoteChapterTitle,
  parseChapterTitle,
  resolveChapterTitle,
} from "../../notes/bookNotesUtils";
import { readingSessionsQueryOptions } from "../../queries/readingQueries";
import { EmptyPanel } from "../../ui/ReadingCards";
import { formatClock } from "../../ui/readingDates";
import {
  readingDangerButtonClass,
  readingGhostButtonClass,
  readingInputClass,
  readingLabelClass,
  readingPrimaryButtonClass,
  readingSmallGhostButtonClass,
} from "../../ui/readingUi";

function OngoingSessionContent() {
  const navigate = useNavigate();
  const { data: session } = useQuery(readingSessionsQueryOptions.active);
  const cancelMutation = useCancelReadingSessionMutation();
  const addNoteMutation = useAddReadingSessionNoteMutation();
  const { elapsedSeconds, isRunning, start, pause } = useReadingTimer();

  const [chapterTitle, setChapterTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [finishDialogOpen, setFinishDialogOpen] = useState(false);
  const hasInitializedChapter = useRef(false);

  const { data: chapterGroups } = useQuery({
    ...readingSessionsQueryOptions.bookChapterNotes(session?.bookId ?? ""),
    enabled: !!session?.bookId,
  });

  useEffect(() => {
    hasInitializedChapter.current = false;
  }, [session?.id]);

  useEffect(() => {
    const newestChapter = getNewestNoteChapterTitle(chapterGroups);
    if (hasInitializedChapter.current || !newestChapter) {
      return;
    }

    const parsed = parseChapterTitle(newestChapter);
    setChapterTitle(parsed.title || newestChapter);
    hasInitializedChapter.current = true;
  }, [chapterGroups, session?.id]);

  if (!session) {
    return (
      <div className="mx-auto max-w-xl space-y-6">
        <div>
          <p className="micro-label">Reading session</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-balance">
            No session in progress.
          </h1>
        </div>
        <EmptyPanel title="There is nothing to resume right now.">
          <p>
            Pick a book from your library to start a new timed reading session.
          </p>
          <p className="sr-only">No active session.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link to="/reading/books" className={readingPrimaryButtonClass}>
              Open library
            </Link>
            <Link
              to="/reading/dashboard"
              className={readingGhostButtonClass}
            >
              Reading dashboard
            </Link>
          </div>
        </EmptyPanel>
      </div>
    );
  }

  const canSave = chapterTitle.trim().length > 0 && notes.trim().length > 0;

  const handleSaveNote = async () => {
    if (!canSave) {
      return;
    }

    const savedChapterTitle = chapterTitle.trim();

    await addNoteMutation.mutateAsync({
      sessionId: session.id,
      bookId: session.bookId,
      chapterTitle: resolveChapterTitle(savedChapterTitle, chapterGroups),
      content: notes.trim(),
    });

    setNotes("");
    setChapterTitle(savedChapterTitle);
    toast.success("Note saved.");
  };

  const handleFinished = (suggestMarkAsFinished: boolean) => {
    if (suggestMarkAsFinished) {
      toast.message(
        "You reached the last page — consider marking the book as Finished.",
      );
    }

    navigate({ to: "/reading/dashboard" });
  };

  return (
    <div className="space-y-6">
      <section aria-labelledby="session-heading" className="panel relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.12),transparent_65%)]"
        />
        <div className="relative">
          <p className="micro-label">Reading now</p>
          <h1
            id="session-heading"
            className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-balance"
          >
            {session.bookTitle}
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">{session.bookAuthor}</p>
          <p className="sr-only">Reading session</p>
          <p className="sr-only">
            {session.bookAuthor} · Started at page {session.startPage}
          </p>

          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="micro-label">Elapsed</p>
              <p
                className="mt-1 font-display text-5xl leading-none font-semibold tabular sm:text-6xl"
                aria-live="off"
              >
                {formatClock(elapsedSeconds)}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Started at page {session.startPage}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={isRunning ? pause : start}
                className={isRunning ? readingGhostButtonClass : readingPrimaryButtonClass}
              >
                {isRunning ? "Pause" : "Resume"}
              </button>
              <ButtonWithLoading
                className={readingDangerButtonClass}
                isLoading={cancelMutation.isPending}
                onClick={async () => {
                  await cancelMutation.mutateAsync(session.id);
                  navigate({ to: "/reading/books" });
                }}
              >
                Cancel
              </ButtonWithLoading>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section aria-labelledby="finish-heading" className="panel p-6">
            <h2 id="finish-heading" className="micro-label">
              Finish the session
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Record the page you stopped on. Finishing saves the elapsed time
              with this session.
            </p>
            <button
              type="button"
              className={`${readingPrimaryButtonClass} mt-4`}
              onClick={() => setFinishDialogOpen(true)}
            >
              Finish session
            </button>
          </section>

          <section aria-labelledby="live-note-heading" className="panel p-6">
            <h2 id="live-note-heading" className="micro-label">
              Add a chapter note
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="chapter-title" className={readingLabelClass}>
                  Chapter title
                </label>
                <input
                  id="chapter-title"
                  value={chapterTitle}
                  onChange={(event) => setChapterTitle(event.target.value)}
                  placeholder="e.g. Flux și concentrare"
                  className={readingInputClass}
                />
              </div>
              <div>
                <label htmlFor="session-notes" className={readingLabelClass}>
                  Note
                </label>
                <textarea
                  id="session-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="A line worth keeping…"
                  rows={4}
                  className={`${readingInputClass} resize-y`}
                />
              </div>
              <ButtonWithLoading
                onClick={handleSaveNote}
                disabled={!canSave}
                isLoading={addNoteMutation.isPending}
                className={readingSmallGhostButtonClass}
              >
                Save note
              </ButtonWithLoading>
            </div>
          </section>
        </div>

        <BookPreviousNotesPanel bookId={session.bookId} />
      </div>

      <FinishReadingSessionDialog
        session={session}
        open={finishDialogOpen}
        onOpenChange={setFinishDialogOpen}
        elapsedSeconds={elapsedSeconds}
        onFinished={handleFinished}
      />
    </div>
  );
}

function OngoingReadingSessionPage() {
  return <OngoingSessionContent />;
}

export default OngoingReadingSessionPage;
