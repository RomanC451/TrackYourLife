import { describe, expect, it } from "vitest";

import {
  advancePracticeSession,
  pickRandomSong,
  readPracticeSession,
  startPracticeSession,
  writePracticeSession,
  type PracticeSong,
} from "../practiceSession";

const songs: PracticeSong[] = [
  { tabUrl: "/a", songName: "A", artistName: "Artist" },
  { tabUrl: "/b", songName: "B", artistName: "Artist" },
  { tabUrl: "/c", songName: "C", artistName: "Artist" },
];

describe("practiceSession", () => {
  it("starts with a song from the pool", () => {
    const session = startPracticeSession(
      { kind: "favorites", label: "Favorites" },
      songs,
    );

    expect(session).not.toBeNull();
    expect(songs.map((song) => song.tabUrl)).toContain(session!.currentUrl);
    expect(session!.recentUrls).toEqual([session!.currentUrl]);
  });

  it("avoids the current song when picking the next one", () => {
    const next = pickRandomSong(songs, {
      currentUrl: "/a",
      recentUrls: ["/a"],
    });

    expect(next).not.toBeNull();
    expect(next!.tabUrl).not.toBe("/a");
  });

  it("advances the session and keeps recent history", () => {
    const started = startPracticeSession(
      { kind: "favorites", label: "Favorites" },
      songs,
    )!;
    const advanced = advancePracticeSession(started)!;

    expect(advanced.currentUrl).not.toBe(started.currentUrl);
    expect(advanced.recentUrls[0]).toBe(advanced.currentUrl);
    expect(advanced.recentUrls).toContain(started.currentUrl);
  });

  it("round-trips session storage", () => {
    const memory = new Map<string, string>();
    const storage = {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
      removeItem: (key: string) => {
        memory.delete(key);
      },
    };

    const session = startPracticeSession(
      { kind: "playlist", playlistId: "p1", label: "Warmup" },
      songs,
    )!;
    writePracticeSession(session, storage);

    expect(readPracticeSession(storage)).toEqual(session);

    writePracticeSession(null, storage);
    expect(readPracticeSession(storage)).toBeNull();
  });
});
