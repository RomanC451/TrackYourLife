import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createQueryClientWrapper } from "@/test/queryClientWrapper";

import {
  getGuitarTabDevices,
  getGuitarTabPlaybackSettings,
  type GuitarTabContent,
} from "../../api/guitarTabsApi";
import { resetGuitarTabPlaybackSettings } from "../../lib/playbackSettings";
import GuitarTabContentView from "../GuitarTabContent";

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

vi.stubGlobal("ResizeObserver", ResizeObserverMock);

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

vi.mock("../../api/guitarTabsApi", async () => {
  const actual = await vi.importActual<typeof import("../../api/guitarTabsApi")>(
    "../../api/guitarTabsApi",
  );
  return {
    ...actual,
    getGuitarTabDevices: vi.fn(async () => []),
    getGuitarTabPlaybackSettings: vi.fn(async ({ deviceId, url }) => ({
      deviceId,
      tabUrl: url,
      speed: 0.2,
      semitones: 0,
      useFlats: false,
      autoscroll: true,
      syncVideo: true,
    })),
  };
});

const tab: GuitarTabContent = {
  id: 5059138,
  songName: "Viu",
  artistName: "Bosquito",
  type: "Chords",
  tonality: "F#m",
  tuningName: "Standard",
  tuning: "E A D G B E",
  capo: 2,
  rating: 4.55,
  votes: 5,
  content: "[Intro]\n[ch]Am[/ch] [ch]G[/ch]\n[Verse 1]\n[tab]line[/tab]",
  tabUrl: "https://tabs.ultimate-guitar.com/tab/bosquito/viu-chords-5059138",
  chords: [
    {
      name: "Am",
      shapes: [
        {
          frets: [0, 1, 2, 2, 0, -1],
          fingers: [0, 1, 3, 2, 0, 0],
          position: 0,
          barreFret: null,
          barreFromString: null,
          barreToString: null,
          barreFinger: null,
        },
        {
          frets: [5, 5, 6, 7, 7, 5],
          fingers: [1, 1, 2, 3, 4, 1],
          position: 5,
          barreFret: 5,
          barreFromString: 0,
          barreToString: 5,
          barreFinger: 1,
        },
      ],
    },
  ],
  youtubeUrl: null,
};

describe("GuitarTabContentView", () => {
  beforeEach(() => {
    localStorage.clear();
    resetGuitarTabPlaybackSettings();
    vi.mocked(getGuitarTabDevices).mockResolvedValue([]);
    vi.mocked(getGuitarTabPlaybackSettings).mockImplementation(
      async ({ deviceId, url }) => ({
        deviceId,
        tabUrl: url,
        speed: 0.2,
        semitones: 0,
        useFlats: false,
        autoscroll: true,
        syncVideo: true,
      }),
    );
  });

  it("shows the song, chord diagram, section, and chord names", () => {
    render(<GuitarTabContentView tab={tab} />, {
      wrapper: createQueryClientWrapper(),
    });

    expect(screen.getByRole("heading", { name: "Viu" })).toBeInTheDocument();
    expect(screen.getByText(/Bosquito/)).toBeInTheDocument();
    expect(screen.getByText("Key F#m")).toBeInTheDocument();
    expect(screen.getByText("Capo 2")).toBeInTheDocument();
    expect(screen.getByText("E A D G B E")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tune to E A D G B E" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Intro")).toBeInTheDocument();
    expect(screen.getByText("Verse 1")).toBeInTheDocument();
    expect(screen.getAllByText("Am").length).toBeGreaterThan(0);
    expect(screen.getByText("G")).toBeInTheDocument();
    expect(screen.getByText("line")).toBeInTheDocument();
    expect(screen.getByText("1 of 2")).toBeInTheDocument();
    expect(document.querySelector("figure svg")?.textContent).toContain("3");

    expect(document.querySelectorAll("circle.fill-amber-400")).toHaveLength(3);

    fireEvent.click(screen.getByRole("button", { name: "Next Am shape" }));
    expect(screen.getByText("2 of 2")).toBeInTheDocument();
    expect(document.querySelectorAll("circle.fill-amber-400")).toHaveLength(3);
  });

  it("saves nothing until speed changes, then reset restores this tab's settings", async () => {
    const deviceId = "11111111-1111-1111-1111-111111111111";
    localStorage.setItem("deviceId", deviceId);
    vi.mocked(getGuitarTabDevices).mockResolvedValue([
      {
        deviceId,
        name: "Laptop",
      },
    ]);
    vi.mocked(getGuitarTabPlaybackSettings).mockResolvedValue({
      deviceId,
      tabUrl: tab.tabUrl,
      speed: 0.2,
      semitones: 0,
      useFlats: false,
      autoscroll: true,
      syncVideo: true,
    });

    render(<GuitarTabContentView tab={tab} />, {
      wrapper: createQueryClientWrapper(),
    });

    const deviceButton = await screen.findByRole("button", { name: "Device" });
    await waitFor(() => {
      expect(deviceButton).toHaveTextContent("Laptop");
    });
    await waitFor(() => {
      expect(getGuitarTabPlaybackSettings).toHaveBeenCalledWith({
        deviceId,
        url: tab.tabUrl,
      });
    });
    expect(screen.queryByRole("button", { name: "Save settings" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Increase speed" }));

    expect(
      screen.getByRole("button", { name: "Save settings" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("spinbutton", { name: "Speed" })).toHaveAttribute(
      "aria-valuenow",
      "0.3",
    );

    fireEvent.click(screen.getByRole("button", { name: "Device" }));
    fireEvent.click(
      await screen.findByRole("button", { name: "Reset settings" }),
    );

    expect(screen.getByRole("spinbutton", { name: "Speed" })).toHaveAttribute(
      "aria-valuenow",
      "0.2",
    );
    expect(
      screen.queryByRole("button", { name: "Save settings" }),
    ).not.toBeInTheDocument();
  });

  it("loads a different saved speed for another tab on the same device", async () => {
    const deviceId = "11111111-1111-1111-1111-111111111111";
    localStorage.setItem("deviceId", deviceId);
    const otherTab = {
      ...tab,
      songName: "Wonderwall",
      tabUrl: "https://tabs.ultimate-guitar.com/tab/oasis/wonderwall-chords-123",
    };
    vi.mocked(getGuitarTabPlaybackSettings).mockImplementation(
      async ({ deviceId: requestedDeviceId, url }) => ({
        deviceId: requestedDeviceId,
        tabUrl: url,
        speed: url === otherTab.tabUrl ? 1.4 : 0.5,
        semitones: 0,
        useFlats: false,
        autoscroll: true,
        syncVideo: true,
      }),
    );

    const { rerender } = render(<GuitarTabContentView tab={tab} />, {
      wrapper: createQueryClientWrapper(),
    });

    await waitFor(() => {
      expect(screen.getByRole("spinbutton", { name: "Speed" })).toHaveAttribute(
        "aria-valuenow",
        "0.5",
      );
    });

    rerender(<GuitarTabContentView tab={otherTab} />);

    await waitFor(() => {
      expect(screen.getByRole("spinbutton", { name: "Speed" })).toHaveAttribute(
        "aria-valuenow",
        "1.4",
      );
    });
    expect(getGuitarTabPlaybackSettings).toHaveBeenCalledWith({
      deviceId,
      url: otherTab.tabUrl,
    });
  });
});
