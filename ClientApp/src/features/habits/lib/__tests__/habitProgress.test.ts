import { describe, expect, it } from "vitest";

import type { GoodHabitDto, HabitsOverviewDto } from "@/services/openapi";

import { goodHabitTodayProgress, todayHabitsProgress } from "../habitProgress";
import {
  formatScheduleDays,
  getSlipTimerParts,
  slipFreeStatusLabel,
} from "../habitTime";

function goodHabit(overrides: Partial<GoodHabitDto> = {}): GoodHabitDto {
  return {
    isLoading: false,
    isDeleting: false,
    id: "good-1",
    name: "Walk",
    weekdays: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ],
    times: ["08:00:00", "18:00:00"],
    todaysTimes: ["08:00:00", "18:00:00"],
    todaysCheckedTimes: ["08:00:00"],
    scheduledToday: true,
    completedToday: false,
    currentStreak: 2,
    bestStreak: 4,
    history: [],
    ...overrides,
  };
}

describe("habit progress helpers", () => {
  it("counts today's remaining check-offs for a scheduled habit", () => {
    expect(goodHabitTodayProgress(goodHabit())).toEqual({
      total: 2,
      done: 1,
      remaining: 1,
      percent: 50,
    });
  });

  it("summarizes today's scheduled habits and best streak", () => {
    const overview: HabitsOverviewDto = {
      isLoading: false,
      isDeleting: false,
      timeZoneId: "Europe/Bucharest",
      today: "2027-01-01",
      goodHabits: [
        goodHabit(),
        goodHabit({
          id: "good-2",
          name: "Read",
          todaysTimes: ["21:00:00"],
          todaysCheckedTimes: ["21:00:00"],
          completedToday: true,
          currentStreak: 5,
        }),
        goodHabit({
          id: "good-3",
          name: "Stretch",
          scheduledToday: false,
          todaysTimes: [],
          todaysCheckedTimes: [],
          currentStreak: 1,
        }),
      ],
      badHabits: [],
    };

    expect(todayHabitsProgress(overview)).toEqual({
      scheduledCount: 2,
      completedCount: 1,
      totalTimes: 3,
      doneTimes: 2,
      remainingTimes: 1,
      remainingHabits: 1,
      percent: 67,
      bestCurrentStreak: 5,
    });
  });
});

describe("habit time helpers", () => {
  it("splits a slip timer into days, hours, and minutes", () => {
    const started = "2027-01-01T00:00:00.000Z";
    const now = Date.parse("2027-01-02T03:04:00.000Z");
    expect(getSlipTimerParts(started, now)).toEqual({
      days: 1,
      hours: 3,
      minutes: 4,
    });
  });

  it("labels slip-free milestones without extra noise", () => {
    expect(slipFreeStatusLabel({ days: 0, hours: 0, minutes: 12 })).toBe(
      "The timer just started",
    );
    expect(slipFreeStatusLabel({ days: 7, hours: 1, minutes: 0 })).toBe(
      "A full week slip-free",
    );
  });

  it("formats common weekday schedules", () => {
    expect(
      formatScheduleDays([
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ]),
    ).toBe("Every day");
    expect(
      formatScheduleDays([
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
      ]),
    ).toBe("Weekdays");
  });
});
