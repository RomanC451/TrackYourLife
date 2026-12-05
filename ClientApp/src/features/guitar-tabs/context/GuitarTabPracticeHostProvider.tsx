import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "@tanstack/react-router";

import GuitarTabPracticeDock from "../components/GuitarTabPracticeDock";
import type { SavedGuitarTab } from "../api/guitarTabsApi";
import {
  advancePracticeSession,
  currentPracticeSong,
  readPracticeSession,
  startPracticeSession,
  toPracticeSongs,
  writePracticeSession,
  type PracticeSessionState,
  type PracticeSource,
} from "../lib/practiceSession";

type GuitarTabPracticeContextValue = {
  session: PracticeSessionState | null;
  start: (source: PracticeSource, songs: SavedGuitarTab[]) => boolean;
  next: () => boolean;
  end: () => void;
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

export function GuitarTabPracticeHostProvider({
  children,
}: {
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const [session, setSession] = useState<PracticeSessionState | null>(() =>
    readPracticeSession(),
  );

  const persist = useCallback((next: PracticeSessionState | null) => {
    writePracticeSession(next);
    setSession(next);
  }, []);

  const start = useCallback(
    (source: PracticeSource, songs: SavedGuitarTab[]) => {
      const next = startPracticeSession(source, toPracticeSongs(songs));
      if (next == null) {
        return false;
      }
      persist(next);
      openTab(navigate, next.currentUrl);
      return true;
    },
    [navigate, persist],
  );

  const next = useCallback(() => {
    if (session == null) {
      return false;
    }
    const advanced = advancePracticeSession(session);
    if (advanced == null) {
      return false;
    }
    persist(advanced);
    openTab(navigate, advanced.currentUrl);
    return true;
  }, [navigate, persist, session]);

  const end = useCallback(() => {
    persist(null);
  }, [persist]);

  const value = useMemo(
    () => ({ session, start, next, end }),
    [session, start, next, end],
  );

  const current = session ? currentPracticeSong(session) : null;

  return (
    <GuitarTabPracticeContext.Provider value={value}>
      {children}
      {session && current ? (
        <GuitarTabPracticeDock
          sourceLabel={session.source.label}
          song={current}
          onNext={() => {
            next();
          }}
          onEnd={end}
        />
      ) : null}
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
