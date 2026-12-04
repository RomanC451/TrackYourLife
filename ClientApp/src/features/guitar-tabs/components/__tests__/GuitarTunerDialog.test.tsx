import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetTunerLibrary } from "../../lib/customTunings";
import GuitarTunerDialog from "../GuitarTunerDialog";

vi.mock("@/contexts/AppGeneralContextProvider", () => ({
  useAppGeneralStateContext: () => ({
    screenSize: { width: 1400 },
    queryToolsRef: { current: null },
    routerToolsRef: { current: null },
  }),
}));

vi.mock("../../hooks/useTunerMicrophone", async () => {
  const actual = await vi.importActual<
    typeof import("../../hooks/useTunerMicrophone")
  >("../../hooks/useTunerMicrophone");
  return {
    ...actual,
    useTunerMicrophone: () => ({
      status: "listening",
      pitchHz: null,
      pitchFrame: 0,
      request: vi.fn(),
    }),
  };
});

vi.mock("../../lib/referencePluck", () => ({
  playReferencePluck: () => ({
    stop: vi.fn(),
    finished: Promise.resolve(),
  }),
}));

describe("GuitarTunerDialog", () => {
  beforeEach(() => {
    resetTunerLibrary();
    class FakeAudioContext {
      state = "running";
      resume() {
        return Promise.resolve();
      }
      close() {
        return Promise.resolve();
      }
    }
    vi.stubGlobal("AudioContext", FakeAudioContext);
  });

  it("opens the tuner on the tab tuning", () => {
    render(
      <GuitarTunerDialog
        tuningNotes="D A D G B E"
        tuningName="Drop D"
        capo={2}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Tune to Drop D" }));

    expect(screen.getByRole("dialog", { name: "Tune · Drop D" })).toBeInTheDocument();
    expect(
      screen.getByText(/Open strings D A D G B E · Capo 2/),
    ).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveTextContent("Drop D");
    expect(screen.getByRole("button", { name: "D, string 1" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "New tuning" }),
    ).not.toBeInTheDocument();
  });
});
