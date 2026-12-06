import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import GuitarTabPracticeDock from "../components/GuitarTabPracticeDock";
import type { GuitarPracticeSession } from "../api/guitarTabsApi";
import {
  useFinishPracticeSessionMutation,
  useStartPracticeSessionMutation,
  useUpdatePracticeCurrentTabMutation,
} from "../mutations/useGuitarPracticeMutations";
import {
  guitarPracticeQueryKeys,
  guitarPracticeQueryOptions,
} from "../queries/guitarPracticeQueries";
import { guitarTabsQueryOptions } from "../queries/guitarTabsQueries";
import {
  pickRandomSong,
  toPracticeSongs,
  type PracticeSong,
} from "../lib/practiceSession";
import {
  readPracticePool,
  writePracticePool,
} from "../lib/practicePool";
import {
  clearPracticeTimerStorage,
  isPracticeIdleExpired,
  readPracticePausedAt,
  writePracticePausedAt,
} from "../lib/practiceIdle";
import { foldPracticeTimerIfRunning } from "../lib/practiceTimerStorage";
import {
  PracticeTimerProvider,
  useOptionalPracticeTimer,
} from "./PracticeTimerContext";

type TabPresence = {
  tabUrl: string;
  songName: string;
  artistName: string;
};

type GuitarTabPracticeContextValue = {
  session: GuitarPracticeSession | null;
  ensureOnTab: (tab: TabPresence) => Promise<void>;
  leaveTab: () => void;
  shuffle: () => Promise<boolean>;
  openCurrent: () => void;
};

const GuitarTabPracticeContext =
  createContext<GuitarTabPracticeContextValue | null>(null);

function openTab(
  navigate: ReturnType<typeof useNavigate>,
  tabUrl: string,
) {
  void navigate({
    to: "/guitar-tabs/tab",
    search: { url: tabUrl },
  });
}

function isValidSession(
  value: unknown,
): value is GuitarPracticeSession {
  return (
    value != null &&
    typeof value === "object" &&
    typeof (value as GuitarPracticeSession).id === "string" &&
    (value as GuitarPracticeSession).id.length > 0 &&
    typeof (value as GuitarPracticeSession).currentTabUrl === "string"
  );
}

function readElapsedFromStorage(sessionId: string): number {
  const timerKey = `guitar-practice-timer-${sessionId}`;
  try {
    const startedRaw = localStorage.getItem(`${timerKey}-started`);
    const accumulatedRaw = localStorage.getItem(`${timerKey}-accumulated`);
    const startedAt =
      startedRaw == null || startedRaw === "null"
        ? null
        : (JSON.parse(startedRaw) as number | null);
    const accumulated =
      accumulatedRaw == null ? 0 : (JSON.parse(accumulatedRaw) as number);
    if (startedAt == null) {
      return accumulated;
    }
    return accumulated + Math.floor((Date.now() - startedAt) / 1000);
  } catch {
    return 0;
  }
}

function GuitarTabPracticeDockHost({
  session,
  onOpenCurrent,
  onShuffle,
}: {
  session: GuitarPracticeSession;
  onOpenCurrent: () => void;
  onShuffle: () => void;
}) {
  const timer = useOptionalPracticeTimer();
  return (
    <GuitarTabPracticeDock
      song={{
        tabUrl: session.currentTabUrl,
        songName: session.currentSongName,
        artistName: session.currentArtistName,
      }}
      elapsedSeconds={timer?.elapsedSeconds ?? 0}
      isRunning={timer?.isRunning ?? false}
      onOpenCurrent={onOpenCurrent}
      onShuffle={onShuffle}
    />
  );
}

function GuitarTabPracticeSessionController({
  children,
}: {
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { data: rawSession } = useQuery(guitarPracticeQueryOptions.active());
  const session = isValidSession(rawSession) ? rawSession : null;
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const startMutation = useStartPracticeSessionMutation();
  const finishMutation = useFinishPracticeSessionMutation();
  const updateCurrentMutation = useUpdatePracticeCurrentTabMutation();
  const timer = useOptionalPracticeTimer();
  const ensuringRef = useRef(false);
  const finishingRef = useRef(false);
  const onTabRef = useRef(false);

  const finishIdleSession = useCallback(async () => {
    const active = sessionRef.current;
    if (active == null || finishingRef.current) {
      return;
    }
    finishingRef.current = true;
    try {
      const durationSeconds = readElapsedFromStorage(active.id);
      await finishMutation.mutateAsync({
        sessionId: active.id,
        durationSeconds,
      });
      writePracticePool(null);
      clearPracticeTimerStorage(active.id);
      await queryClient.invalidateQueries({
        queryKey: guitarPracticeQueryKeys.all,
      });
    } catch {
      // Keep trying on the next idle tick.
    } finally {
      finishingRef.current = false;
    }
  }, [finishMutation, queryClient]);

  useEffect(() => {
    if (session == null) {
      return;
    }

    const checkIdle = () => {
      if (onTabRef.current) {
        return;
      }
      if (isPracticeIdleExpired(session.id)) {
        void finishIdleSession();
      }
    };

    checkIdle();
    const id = window.setInterval(checkIdle, 15_000);
    return () => window.clearInterval(id);
  }, [finishIdleSession, session]);

  const onTabRoute = location.pathname === "/guitar-tabs/tab";

  const pauseSessionClock = useCallback(() => {
    const active = sessionRef.current;
    if (active == null) {
      return;
    }
    timer?.pause();
    foldPracticeTimerIfRunning(active.id);
    // Keep the earliest pause timestamp so the 10-minute idle window is stable.
    if (readPracticePausedAt(active.id) == null) {
      writePracticePausedAt(active.id, Date.now());
    }
  }, [timer]);

  useEffect(() => {
    if (session == null) {
      return;
    }
    if (onTabRoute && onTabRef.current) {
      writePracticePausedAt(session.id, null);
      timer?.start();
      return;
    }
    if (!onTabRoute) {
      pauseSessionClock();
    }
  }, [onTabRoute, pauseSessionClock, session, timer]);

  useEffect(() => {
    if (session == null) {
      return;
    }

    const onPageHide = () => {
      onTabRef.current = false;
      pauseSessionClock();
    };

    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, [pauseSessionClock, session]);

  const ensureOnTab = useCallback(
    async (tab: TabPresence) => {
      if (ensuringRef.current) {
        return;
      }
      ensuringRef.current = true;
      onTabRef.current = true;

      try {
        let active = sessionRef.current;

        if (active != null && isPracticeIdleExpired(active.id)) {
          await finishIdleSession();
          active = null;
          sessionRef.current = null;
        }

        if (active == null) {
          try {
            const created = await startMutation.mutateAsync({
              sourceKind: 0,
              playlistId: null,
              sourceLabel: "Favorites",
              currentTabUrl: tab.tabUrl,
              songName: tab.songName,
              artistName: tab.artistName,
            });
            writePracticePool({
              sessionId: created.id,
              songs: [],
              recentUrls: [tab.tabUrl],
            });
            writePracticePausedAt(created.id, null);
            const fetched = await queryClient.fetchQuery(
              guitarPracticeQueryOptions.active(),
            );
            active = isValidSession(fetched)
              ? fetched
              : {
                  id: created.id,
                  sourceKind: 0,
                  playlistId: null,
                  sourceLabel: "Favorites",
                  currentTabUrl: tab.tabUrl,
                  currentSongName: tab.songName,
                  currentArtistName: tab.artistName,
                  startedOnUtc: new Date().toISOString(),
                  finishedOnUtc: null,
                  sessionDate: null,
                  durationSeconds: null,
                  isActive: true,
                };
            sessionRef.current = active;
            queryClient.setQueryData(guitarPracticeQueryKeys.active, active);
          } catch {
            const existing = await queryClient
              .fetchQuery(guitarPracticeQueryOptions.active())
              .catch(() => null);
            if (!isValidSession(existing)) {
              toast.error("Couldn't start practice tracking for this tab.");
              onTabRef.current = false;
              return;
            }
            active = existing;
            sessionRef.current = active;
          }
        }

        if (
          active != null &&
          typeof active.id === "string" &&
          active.id.length > 0 &&
          active.currentTabUrl !== tab.tabUrl
        ) {
          try {
            await updateCurrentMutation.mutateAsync({
              sessionId: active.id,
              tabUrl: tab.tabUrl,
              songName: tab.songName,
              artistName: tab.artistName,
            });
            const pool = readPracticePool();
            writePracticePool({
              sessionId: active.id,
              songs: pool?.songs ?? [],
              recentUrls: [tab.tabUrl, ...(pool?.recentUrls ?? [])].slice(
                0,
                8,
              ),
            });
          } catch {
            // Stay on the tab even if current-tab sync fails.
          }
        }

        if (active != null) {
          writePracticePausedAt(active.id, null);
          timer?.start();
        }
      } finally {
        ensuringRef.current = false;
      }
    },
    [
      finishIdleSession,
      queryClient,
      startMutation,
      timer,
      updateCurrentMutation,
    ],
  );

  const leaveTab = useCallback(() => {
    onTabRef.current = false;
    pauseSessionClock();
  }, [pauseSessionClock]);

  const openCurrent = useCallback(() => {
    if (session == null) {
      return;
    }
    openTab(navigate, session.currentTabUrl);
  }, [navigate, session]);

  const shuffle = useCallback(async () => {
    if (session == null) {
      return false;
    }

    try {
      const favorites = await queryClient.fetchQuery(
        guitarTabsQueryOptions.favorites(),
      );
      const songs = toPracticeSongs(favorites);
      if (songs.length === 0) {
        toast.error("Add favorite tabs to shuffle.");
        return false;
      }

      const picked = pickRandomSong(songs, {
        currentUrl: session.currentTabUrl,
        recentUrls: readPracticePool()?.recentUrls ?? [],
      });
      if (picked == null) {
        return false;
      }

      await updateCurrentMutation.mutateAsync({
        sessionId: session.id,
        tabUrl: picked.tabUrl,
        songName: picked.songName,
        artistName: picked.artistName,
      });
      writePracticePool({
        sessionId: session.id,
        songs,
        recentUrls: [
          picked.tabUrl,
          ...(readPracticePool()?.recentUrls ?? []),
        ].slice(0, 8),
      });
      openTab(navigate, picked.tabUrl);
      return true;
    } catch {
      toast.error("Couldn't shuffle to another favorite.");
      return false;
    }
  }, [navigate, queryClient, session, updateCurrentMutation]);

  const value = useMemo(
    () => ({
      session,
      ensureOnTab,
      leaveTab,
      shuffle,
      openCurrent,
    }),
    [ensureOnTab, leaveTab, openCurrent, session, shuffle],
  );

  return (
    <GuitarTabPracticeContext.Provider value={value}>
      {children}
      {session ? (
        <GuitarTabPracticeDockHost
          session={session}
          onOpenCurrent={openCurrent}
          onShuffle={() => {
            void shuffle();
          }}
        />
      ) : null}
    </GuitarTabPracticeContext.Provider>
  );
}

export function GuitarTabPracticeHostProvider({
  children,
}: {
  children: ReactNode;
}) {
  const location = useLocation();
  const { data: rawSession } = useQuery(guitarPracticeQueryOptions.active());
  const session = isValidSession(rawSession) ? rawSession : null;
  const onTabRoute = location.pathname === "/guitar-tabs/tab";
  const sessionId = session?.id ?? "inactive";

  // Fold before children read localStorage so a refresh off-tab doesn't keep ticking.
  if (session != null && !onTabRoute) {
    foldPracticeTimerIfRunning(session.id);
  }

  return (
    <PracticeTimerProvider
      sessionId={sessionId}
      enabled={session != null && onTabRoute}
    >
      <GuitarTabPracticeSessionController>
        {children}
      </GuitarTabPracticeSessionController>
    </PracticeTimerProvider>
  );
}

export function useGuitarTabPractice() {
  const value = useContext(GuitarTabPracticeContext);
  if (value == null) {
    throw new Error(
      "useGuitarTabPractice must be used within GuitarTabPracticeHostProvider",
    );
  }
  return value;
}

export type { PracticeSong, TabPresence };
