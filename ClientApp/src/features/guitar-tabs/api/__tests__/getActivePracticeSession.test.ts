import axios from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getActivePracticeSession } from "../guitarTabsApi";

vi.mock("axios", () => ({
  default: {
    get: vi.fn(),
    defaults: { headers: { common: {} } },
  },
}));

const mockedGet = vi.mocked(axios.get);

describe("getActivePracticeSession", () => {
  beforeEach(() => {
    mockedGet.mockReset();
  });

  it("returns null for 204 responses", async () => {
    mockedGet.mockResolvedValue({ status: 204, data: "" });

    await expect(getActivePracticeSession()).resolves.toBeNull();
  });

  it("returns null for empty 200 bodies", async () => {
    mockedGet.mockResolvedValue({ status: 200, data: "" });

    await expect(getActivePracticeSession()).resolves.toBeNull();
  });

  it("returns the session when id is present", async () => {
    const session = {
      id: "afa821dc-70d2-4b9c-b7fc-4444daa87da7",
      sourceKind: 0,
      playlistId: null,
      sourceLabel: "Favorites",
      currentTabUrl: "https://tabs.example/song",
      currentSongName: "Song",
      currentArtistName: "Artist",
      startedOnUtc: "2026-12-06T11:00:00Z",
      finishedOnUtc: null,
      sessionDate: null,
      durationSeconds: null,
      isActive: true,
      accumulatedSeconds: 12,
      isRunning: true,
      runningSinceUtc: "2026-12-06T11:00:12Z",
      lastActivityOnUtc: "2026-12-06T11:00:12Z",
      pausedOnUtc: null,
      serverDurationSeconds: 12,
    };
    mockedGet.mockResolvedValue({ status: 200, data: session });

    await expect(getActivePracticeSession()).resolves.toEqual(session);
  });
});
