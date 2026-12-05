import type { PracticeSong } from "./practiceSession";

const POOL_KEY = "guitar-tabs-practice-pool";

export type PracticePoolState = {
  sessionId: string;
  songs: PracticeSong[];
  recentUrls: string[];
};

export function readPracticePool(): PracticePoolState | null {
  try {
    const raw = sessionStorage.getItem(POOL_KEY);
    if (raw == null || raw.length === 0) {
      return null;
    }
    const parsed = JSON.parse(raw) as PracticePoolState;
    if (
      parsed == null ||
      typeof parsed.sessionId !== "string" ||
      !Array.isArray(parsed.songs)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writePracticePool(state: PracticePoolState | null) {
  if (state == null) {
    sessionStorage.removeItem(POOL_KEY);
    return;
  }
  sessionStorage.setItem(POOL_KEY, JSON.stringify(state));
}
