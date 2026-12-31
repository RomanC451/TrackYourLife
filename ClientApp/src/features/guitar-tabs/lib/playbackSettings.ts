import { useSyncExternalStore } from "react";

export type GuitarTabPlaybackSettings = {
  autoscroll: boolean;
  syncVideo: boolean;
};

const defaultSettings: GuitarTabPlaybackSettings = {
  autoscroll: true,
  syncVideo: true,
};

let current = { ...defaultSettings };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function getGuitarTabPlaybackSettings() {
  return current;
}

export function setGuitarTabPlaybackSettings(
  patch: Partial<GuitarTabPlaybackSettings>,
) {
  current = { ...current, ...patch };
  emit();
}

export function subscribeGuitarTabPlaybackSettings(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useGuitarTabPlaybackSettings() {
  return useSyncExternalStore(
    subscribeGuitarTabPlaybackSettings,
    getGuitarTabPlaybackSettings,
    getGuitarTabPlaybackSettings,
  );
}

export function resetGuitarTabPlaybackSettings() {
  current = { ...defaultSettings };
  emit();
}

export function nextPlayback(
  settings: GuitarTabPlaybackSettings,
  state: { autoscroll: boolean; video: boolean },
) {
  if (!settings.autoscroll && !settings.syncVideo) {
    return state;
  }

  const active =
    (settings.autoscroll && state.autoscroll) ||
    (settings.syncVideo && state.video);
  const next = !active;

  return {
    autoscroll: settings.autoscroll ? next : state.autoscroll,
    video: settings.syncVideo ? next : state.video,
  };
}
