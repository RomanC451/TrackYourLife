import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GuitarPracticeSession } from "../../api/guitarTabsApi";
import {
  PracticeTimerProvider,
  resolveServerElapsed,
  usePracticeTimer,
} from "../PracticeTimerContext";

function sessionFixture(
  overrides: Partial<GuitarPracticeSession> = {},
): GuitarPracticeSession {
  return {
    id: "session-1",
    sourceKind: 0,
    playlistId: null,
    sourceLabel: "Favorites",
    currentTabUrl: "https://tabs.example/song",
    currentSongName: "Song",
    currentArtistName: "Artist",
    startedOnUtc: "2026-12-09T10:00:00.000Z",
    finishedOnUtc: null,
    sessionDate: null,
    durationSeconds: null,
    isActive: true,
    accumulatedSeconds: 60,
    isRunning: false,
    runningSinceUtc: null,
    lastActivityOnUtc: "2026-12-09T10:01:00.000Z",
    pausedOnUtc: "2026-12-09T10:01:00.000Z",
    serverDurationSeconds: 60,
    ...overrides,
  };
}

function TimerProbe() {
  const timer = usePracticeTimer();
  return (
    <div>
      <span data-testid="elapsed">{timer.elapsedSeconds}</span>
      <span data-testid="running">{String(timer.isRunning)}</span>
      <button
        type="button"
        onClick={() =>
          timer.syncFromServer(
            sessionFixture({
              isRunning: true,
              runningSinceUtc: new Date(Date.now() - 5_000).toISOString(),
              serverDurationSeconds: 95,
              accumulatedSeconds: 90,
              pausedOnUtc: null,
            }),
          )
        }
      >
        sync-running
      </button>
      <button
        type="button"
        onClick={() =>
          timer.syncFromServer(
            sessionFixture({
              isRunning: false,
              runningSinceUtc: null,
              serverDurationSeconds: 120,
              accumulatedSeconds: 120,
            }),
          )
        }
      >
        sync-paused
      </button>
    </div>
  );
}

describe("resolveServerElapsed", () => {
  it("uses frozen server duration when paused", () => {
    expect(resolveServerElapsed(sessionFixture())).toEqual({
      baseSeconds: 60,
      runningSinceMs: null,
    });
  });

  it("keeps the server elapsed as the running base", () => {
    const before = Date.now();
    const resolved = resolveServerElapsed(
      sessionFixture({
        isRunning: true,
        runningSinceUtc: new Date(before - 10_000).toISOString(),
        serverDurationSeconds: 70,
      }),
    );

    expect(resolved.baseSeconds).toBe(70);
    expect(resolved.runningSinceMs).toBeGreaterThanOrEqual(before);
  });
});

describe("PracticeTimerProvider", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.setItem("guitar-practice-timer-session-1-started", "1");
    localStorage.setItem("guitar-practice-timer-session-1-accumulated", "9");
    localStorage.setItem("guitar-practice-timer-session-1-paused-at", "1");
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it("clears legacy localStorage timer keys and resyncs from server", () => {
    render(
      <PracticeTimerProvider sessionId="session-1" enabled>
        <TimerProbe />
      </PracticeTimerProvider>,
    );

    expect(localStorage.getItem("guitar-practice-timer-session-1-started")).toBeNull();
    expect(
      localStorage.getItem("guitar-practice-timer-session-1-accumulated"),
    ).toBeNull();
    expect(
      localStorage.getItem("guitar-practice-timer-session-1-paused-at"),
    ).toBeNull();

    act(() => {
      screen.getByRole("button", { name: "sync-paused" }).click();
    });
    expect(screen.getByTestId("elapsed")).toHaveTextContent("120");
    expect(screen.getByTestId("running")).toHaveTextContent("false");

    act(() => {
      screen.getByRole("button", { name: "sync-running" }).click();
    });
    expect(screen.getByTestId("running")).toHaveTextContent("true");
    expect(Number(screen.getByTestId("elapsed").textContent)).toBeGreaterThanOrEqual(
      95,
    );

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(Number(screen.getByTestId("elapsed").textContent)).toBeGreaterThanOrEqual(
      96,
    );
  });

  it("does not tick when disabled even after a running sync", () => {
    render(
      <PracticeTimerProvider sessionId="session-1" enabled={false}>
        <TimerProbe />
      </PracticeTimerProvider>,
    );

    act(() => {
      screen.getByRole("button", { name: "sync-running" }).click();
    });
    expect(screen.getByTestId("running")).toHaveTextContent("false");
    expect(screen.getByTestId("elapsed")).toHaveTextContent("95");
    const before = Number(screen.getByTestId("elapsed").textContent);
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(Number(screen.getByTestId("elapsed").textContent)).toBe(before);
  });
});
