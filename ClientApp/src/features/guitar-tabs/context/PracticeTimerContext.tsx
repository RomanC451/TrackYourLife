import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { GuitarPracticeSession } from "../api/guitarTabsApi";
import { clearPracticeTimerStorage } from "../lib/practiceIdle";

type PracticeTimerContextValue = {
  elapsedSeconds: number;
  isRunning: boolean;
  syncFromServer: (session: GuitarPracticeSession) => void;
};

const PracticeTimerContext = createContext<PracticeTimerContextValue | null>(
  null,
);

export function resolveServerElapsed(session: GuitarPracticeSession): {
  baseSeconds: number;
  runningSinceMs: number | null;
} {
  const serverDuration =
    typeof session.serverDurationSeconds === "number"
      ? session.serverDurationSeconds
      : typeof session.accumulatedSeconds === "number"
        ? session.accumulatedSeconds
        : 0;

  if (!session.isRunning || session.runningSinceUtc == null) {
    return { baseSeconds: serverDuration, runningSinceMs: null };
  }

  // Keep the server elapsed as the base and tick locally from snapshot receipt.
  // Reconstructing from runningSinceUtc made a disabled dock show only the
  // accumulated segment, which dropped the time already counted by the server.
  return { baseSeconds: serverDuration, runningSinceMs: Date.now() };
}

export function PracticeTimerProvider({
  sessionId,
  enabled,
  children,
}: {
  sessionId: string;
  enabled: boolean;
  children: ReactNode;
}) {
  const [baseSeconds, setBaseSeconds] = useState(0);
  const [runningSinceMs, setRunningSinceMs] = useState<number | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    // Drop legacy localStorage timer keys so old devices cannot diverge.
    if (sessionId !== "inactive") {
      clearPracticeTimerStorage(sessionId);
    }
  }, [sessionId]);

  useEffect(() => {
    if (enabled) {
      return;
    }
    setRunningSinceMs((runningSince) => {
      if (runningSince != null) {
        const extraSeconds = Math.max(
          0,
          Math.floor((Date.now() - runningSince) / 1000),
        );
        setBaseSeconds((base) => base + extraSeconds);
      }
      return null;
    });
  }, [enabled]);

  const isRunning = enabled && runningSinceMs != null;

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const id = window.setInterval(() => setTick((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const elapsedSeconds = useMemo(() => {
    if (!enabled || runningSinceMs == null) {
      return baseSeconds;
    }
    return (
      baseSeconds + Math.max(0, Math.floor((Date.now() - runningSinceMs) / 1000))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseSeconds, enabled, runningSinceMs, tick]);

  const syncFromServer = useCallback(
    (session: GuitarPracticeSession) => {
      const resolved = resolveServerElapsed(session);
      setBaseSeconds(resolved.baseSeconds);
      setRunningSinceMs(enabled ? resolved.runningSinceMs : null);
    },
    [enabled],
  );

  const value = useMemo(
    () => ({ elapsedSeconds, isRunning, syncFromServer }),
    [elapsedSeconds, isRunning, syncFromServer],
  );

  return (
    <PracticeTimerContext.Provider value={value}>
      {children}
    </PracticeTimerContext.Provider>
  );
}

export function usePracticeTimer() {
  const context = useContext(PracticeTimerContext);
  if (context == null) {
    throw new Error("usePracticeTimer must be used within PracticeTimerProvider");
  }
  return context;
}

export function useOptionalPracticeTimer() {
  return useContext(PracticeTimerContext);
}
