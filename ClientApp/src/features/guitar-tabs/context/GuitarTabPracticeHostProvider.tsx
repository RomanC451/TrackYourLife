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
import { pausePracticeSessionKeepAlive } from "../api/guitarTabsApi";
import {
  useHeartbeatPracticeSessionMutation,
  usePausePracticeSessionMutation,
  useResumePracticeSessionMutation,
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
  PracticeTimerProvider,
  useOptionalPracticeTimer,
} from "./PracticeTimerContext";

const HEARTBEAT_INTERVAL_MS = 20_000;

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
      elapsedSeconds={
        timer?.elapsedSeconds ??
        (typeof session.serverDurationSeconds === "number"
          ? session.serverDurationSeconds
          : 0)
      }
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
  const updateCurrentMutation = useUpdatePracticeCurrentTabMutation();
  const pauseMutation = usePausePracticeSessionMutation();
  const resumeMutation = useResumePracticeSessionMutation();
  const heartbeatMutation = useHeartbeatPracticeSessionMutation();
  const timer = useOptionalPracticeTimer();
  const ensuringRef = useRef(false);
  const onTabRef = useRef(false);
  const onTabRoute = location.pathname === "/guitar-tabs/tab";

  useEffect(() => {
    if (session == null) {
      return;
    }
    timer?.syncFromServer(session);
  }, [session, timer]);

  const pauseSessionClock = useCallback(
    (keepalive = false) => {
      const active = sessionRef.current;
      if (active == null) {
        return;
      }
      if (keepalive) {
        pausePracticeSessionKeepAlive(active.id);
        return;
      }
      void pauseMutation.mutateAsync(active.id).catch(() => undefined);
    },
    [pauseMutation],
  );

  useEffect(() => {
    if (session == null || !onTabRoute || !onTabRef.current) {
      return;
    }

    const beat = () => {
      void heartbeatMutation
        .mutateAsync(session.id)
        .then((updated) => {
          if (isValidSession(updated)) {
            timer?.syncFromServer(updated);
          }
        })
        .catch(() => undefined);
    };

    const id = window.setInterval(beat, HEARTBEAT_INTERVAL_MS);
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        beat();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [heartbeatMutation, onTabRoute, session, timer]);

  useEffect(() => {
    if (session == null) {
      return;
    }

    // Only this client's tab presence may pause — do not freeze another device's clock.
    const onPageHide = () => {
      if (!onTabRef.current) {
        return;
      }
      onTabRef.current = false;
      pauseSessionClock(true);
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

        // Refresh active (also auto-finishes idle sessions server-side).
        const fetched = await queryClient
          .fetchQuery(guitarPracticeQueryOptions.active())
          .catch(() => null);
        active = isValidSession(fetched) ? fetched : null;
        sessionRef.current = active;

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
            const started = await queryClient.fetchQuery(
              guitarPracticeQueryOptions.active(),
            );
            active = isValidSession(started) ? started : null;
            sessionRef.current = active;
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

        if (active == null) {
          onTabRef.current = false;
          return;
        }

        if (active.currentTabUrl !== tab.tabUrl) {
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

        try {
          const resumed = await resumeMutation.mutateAsync(active.id);
          if (isValidSession(resumed)) {
            sessionRef.current = resumed;
            timer?.syncFromServer(resumed);
          }
        } catch {
          // Session may have been idle-finished between fetch and resume.
          queryClient.setQueryData(guitarPracticeQueryKeys.active, null);
          onTabRef.current = false;
        }
      } finally {
        ensuringRef.current = false;
      }
    },
    [
      queryClient,
      resumeMutation,
      startMutation,
      timer,
      updateCurrentMutation,
    ],
  );

  const leaveTab = useCallback(() => {
    onTabRef.current = false;
    pauseSessionClock(false);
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
