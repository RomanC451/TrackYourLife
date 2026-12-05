import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import GuitarTabPracticeDock from "../GuitarTabPracticeDock";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    ...props
  }: {
    children: React.ReactNode;
    to: string;
    search?: { url: string };
    className?: string;
  }) => (
    <a href={`${props.to}?url=${props.search?.url ?? ""}`} className={props.className}>
      {children}
    </a>
  ),
  useLocation: () => ({
    pathname: "/guitar-tabs/favorites",
    search: {},
  }),
}));

describe("GuitarTabPracticeDock", () => {
  it("shows the current song and fires next/end actions", () => {
    const onNext = vi.fn();
    const onEnd = vi.fn();

    render(
      <GuitarTabPracticeDock
        sourceLabel="Favorites"
        song={{
          tabUrl: "/tabs/indigo",
          songName: "Indigo",
          artistName: "Sam Barber",
        }}
        elapsedSeconds={125}
        onNext={onNext}
        onEnd={onEnd}
      />,
    );

    expect(screen.getByText(/2:05/)).toBeInTheDocument();

    expect(screen.getByRole("region", { name: "Practice session" })).toBeInTheDocument();
    expect(screen.getByText("Practice · Favorites")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Indigo" })).toHaveAttribute(
      "href",
      "/guitar-tabs/tab?url=/tabs/indigo",
    );

    fireEvent.click(screen.getByRole("button", { name: "Next random song" }));
    fireEvent.click(screen.getByRole("button", { name: "End" }));

    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});
