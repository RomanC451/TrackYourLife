import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import GuitarTabSettings from "../GuitarTabSettings";

describe("GuitarTabSettings", () => {
  it("says autoscroll is saved on each tab", () => {
    render(<GuitarTabSettings />);

    expect(
      screen.getByText(
        "Autoscroll and sync scroll are saved on each tab for this device. Open a tab to change those playback settings.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("checkbox", { name: "Autoscroll" }),
    ).not.toBeInTheDocument();
  });
});
