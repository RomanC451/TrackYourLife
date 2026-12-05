import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import GuitarTabPracticeDock from "../components/GuitarTabPracticeDock";
import type {
  GuitarPracticeSession,
  GuitarPracticeSourceKind,
  SavedGuitarTab,
} from "../api/guitarTabsApi";
import {
  finishPracticeSessionKeepAlive,
} from "../api/guitarTabsApi";
import {
  useFinishPracticeSessionMutation,
  useStartPracticeSessionMutation,
  useUpdatePracticeCurrentTabMutation,
} from "../mutations/useGuitarPracticeMutations";
import {
  guitarPracticeQueryKeys,
  guitarPracticeQueryOptions,
} from "../queries/guitarPracticeQueries";
import {
  pickRandomSong,
  toPracticeSongs,
  type PracticeSource,
} from "../lib/practiceSession";
import {
  readPracticePool,
  writePracticePool,
} from "../lib/practicePool";
import {
  PracticeTimerProvider,
  useOptionalPracticeTimer,
} from "./PracticeTimerContext";

type GuitarTabPracticeContextValue = {
  session: GuitarPracticeSession | null;
  start: (source: PracticeSource, songs: SavedGuitarTab[]) => Promise<boolean>;
  next: () => Promise<boolean>;
  end: () => Promise<void>;
  resume: () => void;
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

function sourceKindOf(source: PracticeSource): GuitarPracticeSourceKind {
  return source.kind === "favorites" ? 0 : 1;
}

function GuitarTabPracticeDockHost({
  session,
  onNext,
  onEnd,
}: {
  session: GuitarPracticeSession;
  onNext: () => void;
  onEnd: () => void;
}) {
  const timer = useOptionalPracticeTimer();
  return (
    <GuitarTabPracticeDock
      sourceLabel={session.sourceLabel}
      song={{
        tabUrl: session.currentTabUrl,
        songName: session.currentSongName,
        artistName: session.currentArtistName,
      }}
      elapsedSeconds={timer?.elapsedSeconds ?? 0}
      onNext={onNext}
      onEnd={onEnd}
    />
  );
}

export function GuitarTabPracticeHostProvider({
  children,
}: {
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: session = null } = useQuery(guitarPracticeQueryOptions.active());
  const startMutation = useStartPracticeSessionMutation();
  const finishMutation = useFinishPracticeSessionMutation();
  const updateCurrentMutation = useUpdatePracticeCurrentTabMutation();

  const getElapsed = useCallback(() => {
    const timerKey =
      session != null ? `guitar-practice-timer-${session.id}` : null;
    if (timerKey == null) {
      return 0;
    }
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
  }, [session]);

  useEffect(() => {
    if (session == null) {
      return;
    }

    const onPageHide = () => {
      finishPracticeSessionKeepAlive(session.id, getElapsed());
      writePracticePool(null);
    };

    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, [getElapsed, session]);

  const start = useCallback(
    async (source: PracticeSource, songs: SavedGuitarTab[]) => {
      const practiceSongs = toPracticeSongs(songs);
      const first = pickRandomSong(practiceSongs);
      if (first == null) {
        return false;
      }

      try {
        const created = await startMutation.mutateAsync({
          sourceKind: sourceKindOf(source),
          playlistId: source.kind === "playlist" ? source.playlistId : null,
          sourceLabel: source.label,
          currentTabUrl: first.tabUrl,
          songName: first.songName,
          artistName: first.artistName,
        });
        writePracticePool({
          sessionId: created.id,
          songs: practiceSongs,
          recentUrls: [first.tabUrl],
        });
        openTab(navigate, first.tabUrl);
        return true;
      } catch {
        return false;
      }
    },
    [navigate, startMutation],
  );

  const next = useCallback(async () => {
    if (session == null) {
      return false;
    }
    const pool = readPracticePool();
    const songs = pool?.songs ?? [];
    const picked = pickRandomSong(songs, {
      currentUrl: session.currentTabUrl,
      recentUrls: pool?.recentUrls ?? [],
    });
    if (picked == null) {
      return false;
    }

    try {
      await updateCurrentMutation.mutateAsync({
        sessionId: session.id,
        tabUrl: picked.tabUrl,
        songName: picked.songName,
        artistName: picked.artistName,
      });
      writePracticePool({
        sessionId: session.id,
        songs,
        recentUrls: [picked.tabUrl, ...(pool?.recentUrls ?? [])].slice(0, 8),
      });
      openTab(navigate, picked.tabUrl);
      return true;
    } catch {
      return false;
    }
  }, [navigate, session, updateCurrentMutation]);

  const end = useCallback(async () => {
    if (session == null) {
      writePracticePool(null);
      return;
    }
    const durationSeconds = getElapsed();
    await finishMutation.mutateAsync({
      sessionId: session.id,
      durationSeconds,
    });
    writePracticePool(null);
    await queryClient.invalidateQueries({
      queryKey: guitarPracticeQueryKeys.all,
    });
  }, [finishMutation, getElapsed, queryClient, session]);

  const resume = useCallback(() => {
    if (session == null) {
      return;
    }
    openTab(navigate, session.currentTabUrl);
  }, [navigate, session]);

  const value = useMemo(
    () => ({ session, start, next, end, resume }),
    [session, start, next, end, resume],
  );

  return (
    <GuitarTabPracticeContext.Provider value={value}>
      <PracticeTimerProvider sessionId={session?.id ?? "inactive"}>
        {children}
        {session ? (
          <GuitarTabPracticeDockHost
            session={session}
            onNext={() => {
              void next();
            }}
            onEnd={() => {
              void end();
            }}
          />
        ) : null}
      </PracticeTimerProvider>
    </GuitarTabPracticeContext.Provider>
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
