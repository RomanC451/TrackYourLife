import { afterEach, describe, expect, it } from "vitest";

import {
  PRACTICE_IDLE_FINISH_MS,
  clearPracticeTimerStorage,
  isPracticeIdleExpired,
  readPracticePausedAt,
  writePracticePausedAt,
} from "../practiceIdle";

describe("practiceIdle", () => {
  afterEach(() => {
    clearPracticeTimerStorage("session-1");
  });

  it("expires only after the idle window", () => {
    const now = 1_000_000;
    writePracticePausedAt("session-1", now - PRACTICE_IDLE_FINISH_MS + 1_000);
    expect(isPracticeIdleExpired("session-1", now)).toBe(false);

    writePracticePausedAt("session-1", now - PRACTICE_IDLE_FINISH_MS);
    expect(isPracticeIdleExpired("session-1", now)).toBe(true);
  });

  it("clears paused-at when resumed", () => {
    writePracticePausedAt("session-1", Date.now());
    expect(readPracticePausedAt("session-1")).not.toBeNull();
    writePracticePausedAt("session-1", null);
    expect(readPracticePausedAt("session-1")).toBeNull();
  });
});
