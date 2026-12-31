import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import GuitarTabPracticeDock from "../GuitarTabPracticeDock";

const song = {
  tabUrl: "/tabs/indigo",
  songName: "Indigo",
  artistName: "Sam Barber",
};

describe("GuitarTabPracticeDock", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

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
    expect(
      screen.queryByRole("button", { name: "Shuffle" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Finish practice session" }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Open Indigo\. Hold for practice actions\./i,
      }),
    );

    expect(onOpenCurrent).toHaveBeenCalledTimes(1);
    expect(onShuffle).not.toHaveBeenCalled();
    expect(onFinish).not.toHaveBeenCalled();
  });

  it("reveals larger icon-only shuffle and finish actions after expand", () => {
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

    fireEvent.contextMenu(
      screen.getByRole("region", { name: "Practice session" }),
    );

    const panel = screen.getByRole("region", {
      name: "Practice session",
    }).firstElementChild;
    expect(panel?.className).toContain("w-max");
    expect(panel?.className).not.toContain("12rem");
    expect(screen.getByText("Indigo")).toBeInTheDocument();
    expect(screen.getByText("Indigo").className).not.toContain("truncate");
    expect(screen.getByText("Indigo").closest("div")?.className).toContain(
      "opacity-0",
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
  });

  it("morphs the dock shape with the size expand, then fades content in", () => {
    vi.useFakeTimers();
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

    const region = screen.getByRole("region", { name: "Practice session" });
    const panel = region.firstElementChild as HTMLElement;
    expect(panel.className).toContain("rounded-l-full");

    fireEvent.contextMenu(region);

    expect(panel.style.transition).toContain("width 280ms");
    expect(panel.style.transition).toContain("height 280ms");
    expect(panel.style.transition).toContain("border-top-left-radius 280ms");
    expect(panel.style.transition).toContain("border-bottom-left-radius 280ms");
    expect(screen.getByText("Indigo").closest("div")?.className).toContain(
      "opacity-0",
    );

    act(() => {
      vi.advanceTimersByTime(280);
    });

    expect(screen.getByText("Indigo").closest("div")?.className).toContain(
      "opacity-100",
    );
    expect(panel.style.transition).toBe("");
    expect(panel.style.borderTopLeftRadius).toBe("");
    expect(panel.className).toContain("rounded-l-2xl");
  });

  it("fades content out, then morphs the dock shape while collapsing", () => {
    vi.useFakeTimers();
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

    const region = screen.getByRole("region", { name: "Practice session" });
    const panel = region.firstElementChild as HTMLElement;

    fireEvent.contextMenu(region);
    act(() => {
      vi.advanceTimersByTime(280);
    });

    fireEvent.click(screen.getByRole("button", { name: "Practice timer" }));
    expect(screen.getByText("Indigo").closest("div")?.className).toContain(
      "opacity-0",
    );
    expect(
      screen.getByRole("button", { name: "Shuffle" }),
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(140);
    });

    expect(panel.style.transition).toContain("width 220ms");
    expect(panel.style.transition).toContain("height 220ms");
    expect(panel.style.transition).toContain("border-top-left-radius 220ms");
    expect(panel.style.transition).toContain("border-bottom-left-radius 220ms");

    act(() => {
      vi.advanceTimersByTime(220);
    });

    expect(
      screen.queryByRole("button", { name: "Shuffle" }),
    ).not.toBeInTheDocument();
    expect(panel.className).toContain("rounded-l-full");
    expect(panel.style.borderTopLeftRadius).toBe("");
  });

  it("finishes the session from the expanded menu", () => {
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

    fireEvent.contextMenu(
      screen.getByRole("region", { name: "Practice session" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Finish practice session" }),
    );

    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onOpenCurrent).not.toHaveBeenCalled();
    expect(onShuffle).not.toHaveBeenCalled();
  });
});
