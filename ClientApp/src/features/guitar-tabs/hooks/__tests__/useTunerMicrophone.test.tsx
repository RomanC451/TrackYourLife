import { renderHook, waitFor } from "@testing-library/react";
import { StrictMode, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useTunerMicrophone } from "../useTunerMicrophone";

const SAMPLE_RATE = 44100;
const TEST_HZ = 110;

type FakeTrack = {
  readyState: "live" | "ended";
  stop: () => void;
};

function createLiveTrack(): FakeTrack {
  const track: FakeTrack = {
    readyState: "live",
    stop() {
      track.readyState = "ended";
    },
  };
  return track;
}

function fillSine(samples: Float32Array, sampleRate: number, hz: number) {
  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.sin((2 * Math.PI * hz * i) / sampleRate) * 0.4;
  }
}

class FakeAudioContext {
  state: AudioContextState = "suspended";
  sampleRate = SAMPLE_RATE;
  resumeCalls = 0;
  analyserReads = 0;

  resume() {
    this.resumeCalls += 1;
    this.state = "running";
    return Promise.resolve();
  }

  close() {
    this.state = "closed";
    return Promise.resolve();
  }

  createMediaStreamSource() {
    return {
      connect: () => undefined,
    };
  }

  createAnalyser() {
    return {
      fftSize: 4096,
      getFloatTimeDomainData: (samples: Float32Array) => {
        this.analyserReads += 1;
        if (this.state !== "running") {
          samples.fill(0);
          return;
        }
        fillSine(samples, this.sampleRate, TEST_HZ);
      },
    };
  }
}

function StrictWrapper({ children }: { children: ReactNode }) {
  return <StrictMode>{children}</StrictMode>;
}

describe("useTunerMicrophone", () => {
  let contexts: FakeAudioContext[];
  let tracks: FakeTrack[];
  let getUserMedia: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    contexts = [];
    tracks = [];
    getUserMedia = vi.fn(async () => {
      const track = createLiveTrack();
      tracks.push(track);
      return {
        getTracks: () => [track],
        getAudioTracks: () => [track],
      };
    });

    Object.defineProperty(window, "isSecureContext", {
      configurable: true,
      value: true,
    });
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia },
    });

    vi.stubGlobal(
      "AudioContext",
      class extends FakeAudioContext {
        constructor() {
          super();
          contexts.push(this);
        }
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("resumes a suspended audio context so the first open can hear pitch", async () => {
    const { result } = renderHook(() => useTunerMicrophone());

    await waitFor(() => {
      expect(result.current.status).toBe("listening");
    });
    await waitFor(() => {
      expect(result.current.pitchHz).not.toBeNull();
    });

    expect(contexts.some((context) => context.resumeCalls > 0)).toBe(true);
    expect(result.current.pitchHz).toBeGreaterThan(100);
    expect(result.current.pitchHz).toBeLessThan(120);
  });

  it("still hears pitch after Strict Mode remounts the microphone startup", async () => {
    const { result } = renderHook(() => useTunerMicrophone(), {
      wrapper: StrictWrapper,
    });

    await waitFor(() => {
      expect(result.current.status).toBe("listening");
    });
    await waitFor(() => {
      expect(result.current.pitchHz).not.toBeNull();
    });

    expect(tracks.some((track) => track.readyState === "live")).toBe(true);
    expect(result.current.pitchHz).toBeGreaterThan(100);
    expect(result.current.pitchHz).toBeLessThan(120);
  });

  it("stops the microphone tracks when the tuner unmounts", async () => {
    const { result, unmount } = renderHook(() => useTunerMicrophone());

    await waitFor(() => {
      expect(result.current.status).toBe("listening");
    });

    unmount();

    expect(tracks.length).toBeGreaterThan(0);
    expect(tracks.every((track) => track.readyState === "ended")).toBe(true);
  });
});
