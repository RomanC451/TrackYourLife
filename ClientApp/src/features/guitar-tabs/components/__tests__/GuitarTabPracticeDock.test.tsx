import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import GuitarTabPracticeDock from "../GuitarTabPracticeDock";

describe("GuitarTabPracticeDock", () => {
  it("shows the timer and opens the current tab on short tap", () => {
    const onOpenCurrent = vi.fn();
    const onShuffle = vi.fn();

    render(
      <GuitarTabPracticeDock
        song={{
          tabUrl: "/tabs/indigo",
          songName: "Indigo",
          artistName: "Sam Barber",
        }}
        elapsedSeconds={125}
        isRunning
        onOpenCurrent={onOpenCurrent}
        onShuffle={onShuffle}
      />,
    );

    expect(screen.getByText(/2:05/)).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Practice session" }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Open Indigo\. Hold for shuffle\./i }),
    );

    expect(onOpenCurrent).toHaveBeenCalledTimes(1);
    expect(onShuffle).not.toHaveBeenCalled();
  });

  it("expands for shuffle actions", () => {
    const onOpenCurrent = vi.fn();
    const onShuffle = vi.fn();

    render(
      <GuitarTabPracticeDock
        song={{
          tabUrl: "/tabs/indigo",
          songName: "Indigo",
          artistName: "Sam Barber",
        }}
        elapsedSeconds={12}
        isRunning={false}
        onOpenCurrent={onOpenCurrent}
        onShuffle={onShuffle}
      />,
    );

    fireEvent.contextMenu(
      screen.getByRole("region", { name: "Practice session" }),
    );

    expect(screen.getByText("Indigo")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Shuffle/i }));
    expect(onShuffle).toHaveBeenCalledTimes(1);
    expect(onOpenCurrent).not.toHaveBeenCalled();
  });
});
