import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import HabitHistory from "../HabitHistory";

describe("HabitHistory", () => {
  it("renders a 14-day strip with accessible status labels", () => {
    render(
      <HabitHistory
        kind="good"
        days={[
          {
            isLoading: false,
            isDeleting: false,
            date: "2026-12-31",
            scheduled: true,
            completed: true,
            checkedTimes: ["08:00:00"],
            slipCount: 0,
          },
          {
            isLoading: false,
            isDeleting: false,
            date: "2027-01-01",
            scheduled: true,
            completed: false,
            checkedTimes: ["08:00:00"],
            slipCount: 0,
          },
        ]}
      />,
    );

    expect(screen.getByText("Last 14 days")).toBeInTheDocument();
    expect(screen.getAllByText("Done").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Partial").length).toBeGreaterThan(0);
  });
});
