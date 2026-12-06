/** Synchronously fold a running wall-clock timer into accumulated seconds. */
export function foldPracticeTimerIfRunning(sessionId: string, now = Date.now()): void {
  if (sessionId.length === 0 || sessionId === "inactive") {
    return;
  }

  const startedKey = `guitar-practice-timer-${sessionId}-started`;
  const accumulatedKey = `guitar-practice-timer-${sessionId}-accumulated`;

  try {
    const startedRaw = localStorage.getItem(startedKey);
    if (startedRaw == null || startedRaw === "null" || startedRaw.length === 0) {
      return;
    }
    const startedAt = JSON.parse(startedRaw) as number | null;
    if (typeof startedAt !== "number") {
      localStorage.setItem(startedKey, "null");
      return;
    }

    const accumulatedRaw = localStorage.getItem(accumulatedKey);
    const accumulated =
      accumulatedRaw == null ? 0 : (JSON.parse(accumulatedRaw) as number);
    const nextAccumulated =
      (typeof accumulated === "number" ? accumulated : 0) +
      Math.max(0, Math.floor((now - startedAt) / 1000));

    localStorage.setItem(accumulatedKey, JSON.stringify(nextAccumulated));
    localStorage.setItem(startedKey, "null");
  } catch {
    localStorage.setItem(startedKey, "null");
  }
}
