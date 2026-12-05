import type { SavedGuitarTab } from "../api/guitarTabsApi";

export const PRACTICE_SESSION_STORAGE_KEY = "guitar-tabs-practice-session";

export type PracticeSong = {
  tabUrl: string;
  songName: string;
  artistName: string;
};

export type PracticeSource =
  | { kind: "favorites"; label: string }
  | { kind: "playlist"; playlistId: string; label: string };

export type PracticeSessionState = {
  source: PracticeSource;
  songs: PracticeSong[];
  currentUrl: string;
  recentUrls: string[];
};

const MAX_RECENT = 8;

export function toPracticeSongs(tabs: SavedGuitarTab[]): PracticeSong[] {
  return tabs.map((tab) => ({
    tabUrl: tab.tabUrl,
    songName: tab.songName,
    artistName: tab.artistName,
  }));
}

export function readPracticeSession(
  storage: Pick<Storage, "getItem"> = sessionStorage,
): PracticeSessionState | null {
  try {
    const raw = storage.getItem(PRACTICE_SESSION_STORAGE_KEY);
    if (raw == null || raw.length === 0) {
      return null;
    }
    const parsed = JSON.parse(raw) as PracticeSessionState;
    if (
      parsed == null ||
      typeof parsed !== "object" ||
      !Array.isArray(parsed.songs) ||
      typeof parsed.currentUrl !== "string" ||
      parsed.songs.length === 0
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writePracticeSession(
  state: PracticeSessionState | null,
  storage: Pick<Storage, "setItem" | "removeItem"> = sessionStorage,
) {
  if (state == null) {
    storage.removeItem(PRACTICE_SESSION_STORAGE_KEY);
    return;
  }
  storage.setItem(PRACTICE_SESSION_STORAGE_KEY, JSON.stringify(state));
}

export function pickRandomSong(
  songs: PracticeSong[],
  {
    currentUrl,
    recentUrls = [],
  }: { currentUrl?: string | null; recentUrls?: string[] } = {},
): PracticeSong | null {
  if (songs.length === 0) {
    return null;
  }
  if (songs.length === 1) {
    return songs[0];
  }

  const avoid = new Set(
    [currentUrl, ...recentUrls].filter(
      (url): url is string => url != null && url.length > 0,
    ),
  );
  let pool = songs.filter((song) => !avoid.has(song.tabUrl));
  if (pool.length === 0) {
    pool = songs.filter((song) => song.tabUrl !== currentUrl);
  }
  if (pool.length === 0) {
    pool = songs;
  }

  const index = Math.floor(Math.random() * pool.length);
  return pool[index] ?? null;
}

export function startPracticeSession(
  source: PracticeSource,
  songs: PracticeSong[],
): PracticeSessionState | null {
  const first = pickRandomSong(songs);
  if (first == null) {
    return null;
  }
  return {
    source,
    songs,
    currentUrl: first.tabUrl,
    recentUrls: [first.tabUrl],
  };
}

export function advancePracticeSession(
  state: PracticeSessionState,
): PracticeSessionState | null {
  const next = pickRandomSong(state.songs, {
    currentUrl: state.currentUrl,
    recentUrls: state.recentUrls,
  });
  if (next == null) {
    return null;
  }
  return {
    ...state,
    currentUrl: next.tabUrl,
    recentUrls: [next.tabUrl, ...state.recentUrls].slice(0, MAX_RECENT),
  };
}

export function currentPracticeSong(
  state: PracticeSessionState,
): PracticeSong | null {
  return (
    state.songs.find((song) => song.tabUrl === state.currentUrl) ?? null
  );
}
