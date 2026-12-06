import { afterEach, describe, expect, it } from "vitest";

import { foldPracticeTimerIfRunning } from "../practiceTimerStorage";

describe("foldPracticeTimerIfRunning", () => {
  afterEach(() => {
    localStorage.removeItem("guitar-practice-timer-session-1-started");
    localStorage.removeItem("guitar-practice-timer-session-1-accumulated");
  });

  it("moves running time into accumulated and clears startedAt", () => {
    const now = 1_000_000;
    localStorage.setItem(
      "guitar-practice-timer-session-1-started",
      JSON.stringify(now - 15_000),
    );
    localStorage.setItem(
      "guitar-practice-timer-session-1-accumulated",
      JSON.stringify(40),
    );

    foldPracticeTimerIfRunning("session-1", now);

    expect(
      JSON.parse(
        localStorage.getItem("guitar-practice-timer-session-1-accumulated")!,
      ),
    ).toBe(55);
    expect(
      JSON.parse(
        localStorage.getItem("guitar-practice-timer-session-1-started")!,
      ),
    ).toBeNull();
  });

  it("is a no-op when the timer is already paused", () => {
    localStorage.setItem("guitar-practice-timer-session-1-started", "null");
    localStorage.setItem(
      "guitar-practice-timer-session-1-accumulated",
      JSON.stringify(12),
    );

    foldPracticeTimerIfRunning("session-1");

    expect(
      JSON.parse(
        localStorage.getItem("guitar-practice-timer-session-1-accumulated")!,
      ),
    ).toBe(12);
  });
});
