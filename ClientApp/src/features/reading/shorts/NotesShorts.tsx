import { Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { chapterLabel } from "../ui/ReadingDisplay";
import { formatLongDate } from "../ui/readingDates";
import { readingPrimaryButtonClass } from "../ui/readingUi";
import { loadShortsNotes, type ShortNote } from "./shortsApi";

const iconButtonClass =
  "pointer-events-auto inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card/75 text-foreground backdrop-blur transition-colors hover:border-foreground/25 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

const libraryLinkClass =
  "pointer-events-auto inline-flex h-10 shrink-0 items-center rounded-full border border-border bg-card/75 px-3.5 text-xs font-medium text-muted-foreground backdrop-blur transition-colors hover:border-foreground/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

function quoteSizeClass(length: number): string {
  if (length <= 110) {
    return "text-[1.9rem] leading-[1.22] sm:text-[2.6rem] sm:leading-[1.18] lg:text-5xl lg:leading-[1.15]";
  }
  if (length <= 240) {
    return "text-2xl leading-[1.3] sm:text-4xl sm:leading-[1.25] lg:text-[2.5rem]";
  }
  if (length <= 480) {
    return "text-xl leading-[1.4] sm:text-3xl sm:leading-snug";
  }
  return "text-base leading-relaxed sm:text-2xl sm:leading-snug";
}

export function NotesShorts() {
  const [notes, setNotes] = useState<ShortNote[]>([]);
  const [total, setTotal] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [ready, setReady] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const seenRef = useRef<Set<string>>(new Set());
  const loadingRef = useRef(false);
  const noteCountRef = useRef(0);

  useEffect(() => {
    noteCountRef.current = notes.length;
  }, [notes.length]);

  const loadMore = useCallback(async (): Promise<boolean> => {
    if (loadingRef.current) return false;
    loadingRef.current = true;
    setLoading(true);
    setLoadFailed(false);
    try {
      const result = await loadShortsNotes(Array.from(seenRef.current));
      if (result.notes.length === 0) {
        setTotal(result.total);
        return false;
      }
      if (result.cycled) seenRef.current = new Set();
      for (const note of result.notes) seenRef.current.add(note.id);
      noteCountRef.current += result.notes.length;
      setNotes((current) => [...current, ...result.notes]);
      setTotal(result.total);
      return true;
    } catch {
      setLoadFailed(true);
      return false;
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMore().finally(() => setReady(true));
  }, [loadMore]);

  useEffect(() => {
    if (!ready || notes.length === 0) return;
    const sentinel = sentinelRef.current;
    const root = scrollRef.current;
    if (!sentinel || !root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadMore();
      },
      { root, rootMargin: "0px 0px 60% 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore, notes.length, ready]);

  const scrollToSlide = useCallback((index: number) => {
    const el = scrollRef.current;
    if (!el || el.clientHeight === 0) return;
    const target = Math.max(
      0,
      Math.min(index, Math.max(0, noteCountRef.current - 1)),
    );
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollTo({
      top: target * el.clientHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, []);

  const goNext = useCallback(async () => {
    const el = scrollRef.current;
    if (!el || el.clientHeight === 0) return;
    const current = Math.round(el.scrollTop / el.clientHeight);
    if (current >= noteCountRef.current - 1) {
      const added = await loadMore();
      if (!added) return;
    }
    scrollToSlide(current + 1);
  }, [loadMore, scrollToSlide]);

  const goPrev = useCallback(() => {
    const el = scrollRef.current;
    if (!el || el.clientHeight === 0) return;
    scrollToSlide(Math.round(el.scrollTop / el.clientHeight) - 1);
  }, [scrollToSlide]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el || el.clientHeight === 0) return;
    const nextIndex = Math.max(
      0,
      Math.min(
        Math.round(el.scrollTop / el.clientHeight),
        Math.max(0, noteCountRef.current - 1),
      ),
    );
    setActiveIndex(nextIndex);
    setHasScrolled((current) => current || el.scrollTop > 8);
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "ArrowDown" || event.key === "PageDown") {
      event.preventDefault();
      void goNext();
    } else if (event.key === "ArrowUp" || event.key === "PageUp") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "Home") {
      event.preventDefault();
      scrollToSlide(0);
    } else if (event.key === "End") {
      event.preventDefault();
      scrollToSlide(noteCountRef.current - 1);
    }
  };

  if (!ready) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading shorts…</p>
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className="relative flex min-h-[70vh] flex-col px-2 pb-10">
        <header className="flex items-center justify-between gap-3">
          <Link
            to="/home"
            aria-label="Back to home"
            className={iconButtonClass}
          >
            <ArrowLeft className="size-4" aria-hidden />
          </Link>
          <Link to="/reading/books" className={libraryLinkClass}>
            Library
          </Link>
        </header>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center text-center">
          <p className="micro-label text-primary">Notes · Shorts</p>
          {loadFailed ? (
            <>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-balance">
                Couldn&apos;t load notes.
              </h1>
              <p className="mt-2 text-sm text-muted-foreground text-pretty">
                The shorts feed could not be loaded. Try again.
              </p>
              <button
                type="button"
                onClick={() => void loadMore()}
                className={`${readingPrimaryButtonClass} mt-6`}
              >
                Retry
              </button>
            </>
          ) : (
            <>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-balance">
                Nothing to scroll yet.
              </h1>
              <p className="mt-2 text-sm text-muted-foreground text-pretty">
                Notes you save during a reading session will show up here, one at a
                time.
              </p>
              <Link to="/reading/books" className={`${readingPrimaryButtonClass} mt-6`}>
                Go to library
              </Link>
            </>
          )}
        </div>
      </div>
    );
  }

  const position = total > 0 ? (activeIndex % total) + 1 : 0;
  const showHint = !hasScrolled && activeIndex === 0;

  return (
    <div className="relative h-[calc(100dvh-7.5rem)] overflow-hidden bg-background">
      <h1 className="sr-only">Notes Shorts</h1>
      <p className="sr-only">
        Your notes from every book, shuffled. Scroll, swipe, or use the up and
        down arrow keys to move one note at a time.
      </p>

      <header className="pointer-events-none absolute inset-x-0 top-0 z-20">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-background via-background/75 to-transparent"
        />
        <div className="relative mx-auto flex w-full max-w-3xl items-start justify-between gap-3 px-4 pt-2 sm:px-8">
          <Link
            to="/home"
            aria-label="Back to home"
            className={iconButtonClass}
          >
            <ArrowLeft className="size-4" aria-hidden />
          </Link>

          <div className="flex min-w-0 flex-col items-center pt-0.5 text-center">
            <p className="micro-label text-foreground/70">Notes · Shorts</p>
            <p
              className="tabular mt-0.5 text-sm text-foreground/90"
              aria-label={`Note ${position} of ${total}`}
            >
              <span aria-hidden>{position}</span>
              <span aria-hidden className="mx-1 text-muted-foreground">
                /
              </span>
              <span aria-hidden>{total}</span>
            </p>
            {showHint && (
              <p className="mt-2 inline-flex items-center gap-1 rounded-full border border-border bg-card/70 px-2.5 py-1 text-[11px] text-muted-foreground backdrop-blur">
                <ChevronUp className="size-3" aria-hidden />
                Swipe up for the next note
              </p>
            )}
          </div>

          <Link to="/reading/books" className={libraryLinkClass}>
            Library
          </Link>
        </div>
      </header>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="region"
        aria-roledescription="feed"
        aria-label="Your notes, one at a time"
        aria-busy={loading}
        className="no-scrollbar absolute inset-0 z-10 snap-y snap-mandatory overflow-y-auto overscroll-contain focus-visible:outline-none"
      >
        <ol className="m-0 list-none p-0">
          {notes.map((note, index) => (
            <li key={`${note.id}-${index}`} className="snap-start snap-always">
              <article
                aria-label={`Note ${index + 1} from ${note.bookTitle}`}
                className="mx-auto flex h-[calc(100dvh-7.5rem)] w-full max-w-3xl flex-col px-6 pt-24 pb-7 sm:px-10 sm:pt-28 sm:pb-10"
              >
                <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto py-4">
                  <div className="my-auto">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden
                        className="h-px w-6 shrink-0 bg-primary/70"
                      />
                      <p className="micro-label text-primary">
                        {chapterLabel(note.chapterTitle)}
                      </p>
                    </div>
                    <blockquote className="mt-5">
                      <p
                        className={cn(
                          "font-display font-medium tracking-tight whitespace-pre-line text-foreground text-pretty",
                          quoteSizeClass(note.text.length),
                        )}
                      >
                        <span aria-hidden className="text-primary/90">
                          “
                        </span>
                        {note.text}
                        <span aria-hidden className="text-primary/90">
                          ”
                        </span>
                      </p>
                    </blockquote>
                  </div>
                </div>

                <footer className="shrink-0 border-t border-border pt-5">
                  <div className="flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="line-clamp-2 font-display text-lg leading-snug font-semibold text-balance sm:text-xl">
                        {note.bookTitle}
                      </h2>
                      <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                        {note.bookAuthor}
                      </p>
                      <p className="tabular mt-1 text-xs text-muted-foreground">
                        <time dateTime={note.createdAt}>
                          {formatLongDate(note.createdAt)}
                        </time>
                      </p>
                    </div>
                    <Link
                      to="/reading/books/$bookId"
                      params={{ bookId: note.bookId }}
                      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-4 text-xs font-medium text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    >
                      <BookOpen className="size-3.5" aria-hidden />
                      Open book
                    </Link>
                  </div>
                </footer>
              </article>
            </li>
          ))}
        </ol>

        <div ref={sentinelRef} aria-hidden className="h-px w-full" />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
        {loadFailed ? (
          <button
            type="button"
            onClick={() => void loadMore()}
            className="pointer-events-auto rounded-full border border-primary/40 bg-card/90 px-3.5 py-1.5 text-xs font-medium text-primary backdrop-blur transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            Couldn&apos;t load more notes — tap to retry
          </button>
        ) : loading ? (
          <p
            role="status"
            aria-live="polite"
            className="rounded-full border border-border bg-card/90 px-3.5 py-1.5 text-xs text-muted-foreground backdrop-blur"
          >
            Shuffling more notes…
          </p>
        ) : null}
      </div>

      <div className="pointer-events-none absolute inset-y-0 right-3 z-20 hidden items-center lg:flex">
        <div className="pointer-events-auto flex flex-col gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={activeIndex === 0}
            aria-label="Previous note"
            className={cn(iconButtonClass, "disabled:pointer-events-none disabled:opacity-35")}
          >
            <ChevronUp className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => void goNext()}
            aria-label="Next note"
            className={iconButtonClass}
          >
            <ChevronDown className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotesShorts;
