import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import GuitarTabPracticeDock from "../GuitarTabPracticeDock";

const song = {
  tabUrl: "/tabs/indigo",
  songName: "Indigo",
  artistName: "Sam Barber",
};

describe("GuitarTabPracticeDock", () => {
  it("shows the timer and opens the current tab on short tap", () => {
    const onOpenCurrent = vi.fn();
    const onShuffle = vi.fn();
    const onFinish = vi.fn();

    render(
      <GuitarTabPracticeDock
        song={song}
        elapsedSeconds={125}
        isRunning
        onOpenCurrent={onOpenCurrent}
        onShuffle={onShuffle}
        onFinish={onFinish}
      />,
    );

    expect(screen.getByText(/2:05/)).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Practice session" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Open Indigo/i }));

    expect(onOpenCurrent).toHaveBeenCalledTimes(1);
    expect(onShuffle).not.toHaveBeenCalled();
    expect(onFinish).not.toHaveBeenCalled();
  });

  it("shows larger icon-only shuffle and finish actions", () => {
    const onOpenCurrent = vi.fn();
    const onShuffle = vi.fn();
    const onFinish = vi.fn();

    render(
      <GuitarTabPracticeDock
        song={song}
        elapsedSeconds={12}
        isRunning={false}
        onOpenCurrent={onOpenCurrent}
        onShuffle={onShuffle}
        onFinish={onFinish}
      />,
    );

    const shuffle = screen.getByRole("button", { name: "Shuffle" });
    const finish = screen.getByRole("button", {
      name: "Finish practice session",
    });

    expect(shuffle).toHaveAttribute("title", "Shuffle");
    expect(finish).toHaveAttribute("title", "Finish practice session");
    expect(shuffle).not.toHaveTextContent("Shuffle");
    expect(finish).not.toHaveTextContent("Finish");
    expect(shuffle.className).toContain("size-11");
    expect(finish.className).toContain("size-11");

    fireEvent.click(shuffle);
    expect(onShuffle).toHaveBeenCalledTimes(1);
    expect(onOpenCurrent).not.toHaveBeenCalled();
    expect(onFinish).not.toHaveBeenCalled();

    fireEvent.click(finish);
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onOpenCurrent).not.toHaveBeenCalled();
  });
});
