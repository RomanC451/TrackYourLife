export const PRACTICE_IDLE_FINISH_MS = 10 * 60 * 1000;
export const TAB_PLAY_MIN_COUNT_SECONDS = 30;

function pausedAtKey(sessionId: string) {
  return `guitar-practice-timer-${sessionId}-paused-at`;
}

export function readPracticePausedAt(sessionId: string): number | null {
  try {
    const raw = localStorage.getItem(pausedAtKey(sessionId));
    if (raw == null || raw.length === 0) {
      return null;
    }
    const value = JSON.parse(raw) as number | null;
    return typeof value === "number" ? value : null;
  } catch {
    return null;
  }
}

export function writePracticePausedAt(
  sessionId: string,
  pausedAt: number | null,
) {
  const key = pausedAtKey(sessionId);
  if (pausedAt == null) {
    localStorage.removeItem(key);
    return;
  }
  localStorage.setItem(key, JSON.stringify(pausedAt));
}

export function clearPracticeTimerStorage(sessionId: string) {
  const base = `guitar-practice-timer-${sessionId}`;
  localStorage.removeItem(`${base}-started`);
  localStorage.removeItem(`${base}-accumulated`);
  localStorage.removeItem(pausedAtKey(sessionId));
}

export function isPracticeIdleExpired(
  sessionId: string,
  now = Date.now(),
): boolean {
  const pausedAt = readPracticePausedAt(sessionId);
  if (pausedAt == null) {
    return false;
  }
  return now - pausedAt >= PRACTICE_IDLE_FINISH_MS;
}
