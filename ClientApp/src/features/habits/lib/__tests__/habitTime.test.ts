import { describe, expect, it } from "vitest";

import {
  formatSlipTimer,
  goodHistoryStatus,
  scheduleLabel,
  slipElapsed,
  weekdayInitial,
} from "../habitTime";

describe("scheduleLabel", () => {
  it("labels every day, weekdays, and weekends", () => {
    expect(
      scheduleLabel([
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
      scheduleLabel(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]),
    ).toBe("Weekdays");
    expect(scheduleLabel(["Saturday", "Sunday"])).toBe("Weekends");
  });

  it("lists remaining weekdays in Monday-first order", () => {
    expect(scheduleLabel(["Wednesday", "Monday"])).toBe("Mon · Wed");
  });
});

describe("slipElapsed", () => {
  it("splits elapsed time into days, hours, and minutes", () => {
    const started = "2026-12-30T10:00:00.000Z";
    const now = Date.parse("2027-01-01T12:34:00.000Z");
    expect(slipElapsed(started, now)).toEqual({
      days: 2,
      hours: 2,
      minutes: 34,
    });
    expect(formatSlipTimer(started, now)).toBe("2d 2h 34m");
  });
});

describe("goodHistoryStatus", () => {
  const day = {
    isLoading: false,
    isDeleting: false,
    date: "2026-12-31",
    scheduled: true,
    completed: false,
    checkedTimes: [] as string[],
    slipCount: 0,
  };

  it("marks rest days, completed days, partial days, and misses", () => {
    expect(goodHistoryStatus({ ...day, scheduled: false }, "2027-01-01")).toBe(
      "off",
    );
    expect(goodHistoryStatus({ ...day, completed: true }, "2027-01-01")).toBe(
      "done",
    );
    expect(
      goodHistoryStatus({ ...day, checkedTimes: ["08:00:00"] }, "2027-01-01"),
    ).toBe("partial");
    expect(goodHistoryStatus(day, "2027-01-01")).toBe("missed");
    expect(goodHistoryStatus({ ...day, date: "2027-01-01" }, "2027-01-01")).toBe(
      "open",
    );
  });
});

describe("weekdayInitial", () => {
  it("returns the weekday letter for a calendar date", () => {
    expect(weekdayInitial("2027-01-01")).toBe("F");
  });
});
