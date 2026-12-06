import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocalStorage } from "usehooks-ts";

type PracticeTimerContextValue = {
  elapsedSeconds: number;
  isRunning: boolean;
  start: () => void;
  pause: () => void;
  reset: () => void;
};

const PracticeTimerContext = createContext<PracticeTimerContextValue | null>(
  null,
);

export function PracticeTimerProvider({
  sessionId,
  enabled,
  children,
}: {
  sessionId: string;
  /** When false, the clock stays paused even if localStorage still has a startedAt. */
  enabled: boolean;
  children: ReactNode;
}) {
  const storageKey = `guitar-practice-timer-${sessionId}`;
  const [startedAt, setStartedAt] = useLocalStorage<number | null>(
    `${storageKey}-started`,
    null,
  );
  const [accumulated, setAccumulated] = useLocalStorage(
    `${storageKey}-accumulated`,
    0,
  );
  const [tick, setTick] = useState(0);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const startedAtRef = useRef(startedAt);
  startedAtRef.current = startedAt;
  const accumulatedRef = useRef(accumulated);
  accumulatedRef.current = accumulated;

  const isRunning = enabled && startedAt !== null;

  useLayoutEffect(() => {
    if (enabled) {
      return;
    }
    const runningStartedAt = startedAtRef.current;
    if (runningStartedAt == null) {
      return;
    }
    setAccumulated(
      accumulatedRef.current +
        Math.max(0, Math.floor((Date.now() - runningStartedAt) / 1000)),
    );
    setStartedAt(null);
  }, [enabled, sessionId, setAccumulated, setStartedAt]);

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const id = window.setInterval(() => setTick((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const elapsedSeconds = useMemo(() => {
    if (!enabled || !startedAt) {
      return accumulated;
    }
    return accumulated + Math.floor((Date.now() - startedAt) / 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accumulated, enabled, startedAt, tick]);

  const start = useCallback(() => {
    if (!enabledRef.current) {
      return;
    }
    if (startedAt === null) {
      setStartedAt(Date.now());
    }
  }, [setStartedAt, startedAt]);

  const pause = useCallback(() => {
    if (startedAt !== null) {
      setAccumulated(accumulated + Math.floor((Date.now() - startedAt) / 1000));
      setStartedAt(null);
    }
  }, [accumulated, setAccumulated, setStartedAt, startedAt]);

  const reset = useCallback(() => {
    setStartedAt(null);
    setAccumulated(0);
  }, [setAccumulated, setStartedAt]);

  const value = useMemo(
    () => ({ elapsedSeconds, isRunning, start, pause, reset }),
    [elapsedSeconds, isRunning, pause, reset, start],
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
