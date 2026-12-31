import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import GuitarTabPracticeDock from "../components/GuitarTabPracticeDock";
import type { GuitarPracticeSession } from "../api/guitarTabsApi";
import { pausePracticeSessionKeepAlive } from "../api/guitarTabsApi";
import {
  useFinishPracticeSessionMutation,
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
  onFinish,
  finishDisabled,
}: {
  session: GuitarPracticeSession;
  onOpenCurrent: () => void;
  onShuffle: () => void;
  onFinish: () => void;
  finishDisabled?: boolean;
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
      onFinish={onFinish}
      finishDisabled={finishDisabled}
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
  const finishMutation = useFinishPracticeSessionMutation();
  const timer = useOptionalPracticeTimer();
  const [finishing, setFinishing] = useState(false);

  // Keep callback identities stable — depending on mutation/timer objects recreated
  // each render caused tab.tsx's ensureOnTab/leaveTab effect to loop forever.
  const startMutationRef = useRef(startMutation);
  startMutationRef.current = startMutation;
  const updateCurrentMutationRef = useRef(updateCurrentMutation);
  updateCurrentMutationRef.current = updateCurrentMutation;
  const pauseMutationRef = useRef(pauseMutation);
  pauseMutationRef.current = pauseMutation;
  const resumeMutationRef = useRef(resumeMutation);
  resumeMutationRef.current = resumeMutation;
  const heartbeatMutationRef = useRef(heartbeatMutation);
  heartbeatMutationRef.current = heartbeatMutation;
  const finishMutationRef = useRef(finishMutation);
  finishMutationRef.current = finishMutation;
  const timerRef = useRef(timer);
  timerRef.current = timer;
  const finishingRef = useRef(false);

  const ensuringRef = useRef(false);
  const onTabRef = useRef(false);
  const leaveGenerationRef = useRef(0);
  const onTabRoute = location.pathname === "/guitar-tabs/tab";
  const sessionId = session?.id ?? null;

  const resumeIfOnTab = useCallback((active: GuitarPracticeSession) => {
    if (!onTabRef.current || !active.isActive || active.isRunning) {
      return;
    }
    void resumeMutationRef.current
      .mutateAsync(active.id)
      .then((resumed) => {
        if (isValidSession(resumed)) {
          sessionRef.current = resumed;
          timerRef.current?.syncFromServer(resumed);
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (session == null) {
      return;
    }
    timerRef.current?.syncFromServer(session);
    // Another device may have paused the shared clock while this tab stayed open.
    resumeIfOnTab(session);
  }, [resumeIfOnTab, session]);

  const pauseSessionClock = useCallback((keepalive = false) => {
    const active = sessionRef.current;
    if (active == null) {
      return;
    }
    if (keepalive) {
      pausePracticeSessionKeepAlive(active.id);
      return;
    }
    void pauseMutationRef.current
      .mutateAsync(active.id)
      .then((updated) => {
        if (isValidSession(updated)) {
          sessionRef.current = updated;
          timerRef.current?.syncFromServer(updated);
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (sessionId == null || !onTabRoute) {
      return;
    }

    const beat = () => {
      if (!onTabRef.current) {
        return;
      }
      void heartbeatMutationRef.current
        .mutateAsync(sessionId)
        .then((updated) => {
          if (!isValidSession(updated)) {
            return;
          }
          sessionRef.current = updated;
          timerRef.current?.syncFromServer(updated);
          resumeIfOnTab(updated);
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
  }, [onTabRoute, resumeIfOnTab, sessionId]);

  useEffect(() => {
    if (sessionId == null) {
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
  }, [pauseSessionClock, sessionId]);

  const ensureOnTab = useCallback(
    async (tab: TabPresence) => {
      // Cancel any deferred leave pause before the ensuring guard — StrictMode
      // remounts call ensureOnTab twice and the second hit must still cancel.
      leaveGenerationRef.current += 1;
      onTabRef.current = true;

      if (ensuringRef.current) {
        return;
      }
      ensuringRef.current = true;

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
            const created = await startMutationRef.current.mutateAsync({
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
            await updateCurrentMutationRef.current.mutateAsync({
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
          const resumed = await resumeMutationRef.current.mutateAsync(active.id);
          if (isValidSession(resumed)) {
            sessionRef.current = resumed;
            timerRef.current?.syncFromServer(resumed);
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
    [queryClient],
  );

  const leaveTab = useCallback(() => {
    onTabRef.current = false;
    const generation = ++leaveGenerationRef.current;
    // Defer pause so StrictMode's immediate remount can cancel it.
    window.setTimeout(() => {
      if (generation !== leaveGenerationRef.current || onTabRef.current) {
        return;
      }
      pauseSessionClock(false);
    }, 50);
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

      await updateCurrentMutationRef.current.mutateAsync({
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
  }, [navigate, queryClient, session]);

  const finish = useCallback(async () => {
    const active = sessionRef.current;
    if (active == null || finishingRef.current) {
      return;
    }

    finishingRef.current = true;
    setFinishing(true);
    const shouldLeavePracticeView = onTabRef.current;

    try {
      await finishMutationRef.current.mutateAsync({
        sessionId: active.id,
        durationSeconds: timerRef.current?.elapsedSeconds ?? null,
      });
      writePracticePool(null);
      queryClient.setQueryData(guitarPracticeQueryKeys.active, null);
      sessionRef.current = null;
      onTabRef.current = false;
      if (shouldLeavePracticeView) {
        void navigate({ to: "/guitar-tabs/overview" });
      }
    } catch {
      toast.error("Couldn't finish the practice session.");
    } finally {
      finishingRef.current = false;
      setFinishing(false);
    }
  }, [navigate, queryClient]);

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
          onFinish={() => {
            void finish();
          }}
          finishDisabled={finishing}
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
