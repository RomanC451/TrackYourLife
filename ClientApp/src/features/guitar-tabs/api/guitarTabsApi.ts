import axios from "axios";

import { BASE_PATH } from "@/services/openapi/base";

export type GuitarPlaylist = {
  id: string;
  name: string;
  createdOnUtc: string;
  modifiedOnUtc: string | null;
};

export type GuitarPlaylistIdResponse = {
  id: string;
};

export type GuitarTabDevice = {
  deviceId: string;
  name: string;
};

export type GuitarTabPlaybackSettingsValues = {
  speed: number;
  semitones: number;
  useFlats: boolean;
  autoscroll: boolean;
  syncVideo: boolean;
};

export type GuitarTabPlaybackSettings = GuitarTabPlaybackSettingsValues & {
  deviceId: string;
  tabUrl: string;
};

export type GuitarTabSearchResult = {
  id: number | null;
  songName: string;
  artistName: string;
  type: string;
  votes: number;
  rating: number | null;
  tonality: string | null;
  version: number;
  part: string;
  tabUrl: string;
  artistUrl: string | null;
};

export type GuitarTabSearchResponse = {
  query: string;
  resultsCount: number;
  page: number;
  totalPages: number;
  results: GuitarTabSearchResult[];
};

export type GuitarTabChordShape = {
  frets: number[];
  fingers: number[];
  position: number;
  barreFret: number | null;
  barreFromString: number | null;
  barreToString: number | null;
  barreFinger: number | null;
};

export type GuitarTabChord = {
  name: string;
  shapes: GuitarTabChordShape[];
};

export type GuitarTabContent = {
  id: number;
  songName: string;
  artistName: string;
  type: string;
  tonality: string | null;
  tuningName: string | null;
  tuning: string | null;
  capo: number | null;
  rating: number | null;
  votes: number;
  content: string;
  tabUrl: string;
  chords: GuitarTabChord[];
  youtubeUrl: string | null;
};

export type GuitarTabLibraryState = {
  isFavorite: boolean;
  playlistIds: string[];
  youtubeUrl: string | null;
};

export type SavedGuitarTab = {
  id: string;
  songName: string;
  artistName: string;
  type: string;
  tabUrl: string;
};

export type GuitarTabSaveRequest = {
  tabUrl: string;
  songName: string;
  artistName: string;
  type: string;
};

export type GuitarPracticeSourceKind = 0 | 1;

export type GuitarPracticeOverviewType =
  | "Daily"
  | "Weekly"
  | "Monthly"
  | "Yearly";

export type GuitarPracticeSession = {
  id: string;
  sourceKind: GuitarPracticeSourceKind;
  playlistId: string | null;
  sourceLabel: string;
  currentTabUrl: string;
  currentSongName: string;
  currentArtistName: string;
  startedOnUtc: string;
  finishedOnUtc: string | null;
  sessionDate: string | null;
  durationSeconds: number | null;
  isActive: boolean;
  accumulatedSeconds: number;
  isRunning: boolean;
  runningSinceUtc: string | null;
  lastActivityOnUtc: string;
  pausedOnUtc: string | null;
  serverDurationSeconds: number;
};

export type GuitarPracticeOverview = {
  totalSessions: number;
  totalDurationSeconds: number;
  hasActiveSession: boolean;
};

export type GuitarPracticeDurationHistoryItem = {
  date: string;
  value: number;
  periodStart: string;
  periodEnd: string;
};

export type GuitarTabMostPlayed = {
  tabUrl: string;
  songName: string;
  artistName: string;
  playCount: number;
  totalDurationSeconds: number;
};

const playlistsPath = `${BASE_PATH}/api/guitar-tabs/playlists`;
const devicesPath = `${BASE_PATH}/api/guitar-tabs/devices`;
const playbackSettingsPath = `${BASE_PATH}/api/guitar-tabs/playback-settings`;
const searchPath = `${BASE_PATH}/api/guitar-tabs/search`;
const tabPath = `${BASE_PATH}/api/guitar-tabs/tabs`;
const savedTabsPath = `${BASE_PATH}/api/guitar-tabs/saved-tabs`;
const favoritesPath = `${BASE_PATH}/api/guitar-tabs/favorites`;
const practiceSessionsPath = `${BASE_PATH}/api/guitar-tabs/practice-sessions`;
const practicePath = `${BASE_PATH}/api/guitar-tabs/practice`;
const tabPlaysPath = `${BASE_PATH}/api/guitar-tabs/tab-plays`;

export async function getGuitarPlaylists(): Promise<GuitarPlaylist[]> {
  const response = await axios.get<GuitarPlaylist[]>(playlistsPath);
  return response.data;
}

export async function getGuitarPlaylist(
  playlistId: string,
): Promise<GuitarPlaylist> {
  const response = await axios.get<GuitarPlaylist>(
    `${playlistsPath}/${playlistId}`,
  );
  return response.data;
}

export async function createGuitarPlaylist(
  name: string,
): Promise<GuitarPlaylistIdResponse> {
  const response = await axios.post<GuitarPlaylistIdResponse>(playlistsPath, {
    name,
  });
  return response.data;
}

export async function updateGuitarPlaylist(
  playlistId: string,
  name: string,
): Promise<void> {
  await axios.put(`${playlistsPath}/${playlistId}`, { name });
}

export async function deleteGuitarPlaylist(playlistId: string): Promise<void> {
  await axios.delete(`${playlistsPath}/${playlistId}`);
}

export async function searchGuitarTabs(
  value: string,
  page: number,
): Promise<GuitarTabSearchResponse> {
  const response = await axios.get<GuitarTabSearchResponse>(searchPath, {
    params: { value, page },
  });
  return response.data;
}

export async function getGuitarTab(url: string): Promise<GuitarTabContent> {
  const response = await axios.get<GuitarTabContent>(tabPath, {
    params: { url },
  });
  return response.data;
}

export async function getSavedGuitarTab(
  url: string,
): Promise<GuitarTabLibraryState> {
  const response = await axios.get<GuitarTabLibraryState>(savedTabsPath, {
    params: { url },
  });
  return response.data;
}

export async function setSavedGuitarTabFavorite(
  request: GuitarTabSaveRequest & { isFavorite: boolean },
): Promise<GuitarTabLibraryState> {
  const response = await axios.put<GuitarTabLibraryState>(
    `${savedTabsPath}/favorite`,
    request,
  );
  return response.data;
}

export async function setSavedGuitarTabYoutube(
  request: GuitarTabSaveRequest & { youtubeUrl: string | null },
): Promise<GuitarTabLibraryState> {
  const response = await axios.put<GuitarTabLibraryState>(
    `${savedTabsPath}/youtube`,
    request,
  );
  return response.data;
}

export async function setSavedGuitarTabPlaylists(
  request: GuitarTabSaveRequest & { playlistIds: string[] },
): Promise<GuitarTabLibraryState> {
  const response = await axios.put<GuitarTabLibraryState>(
    `${savedTabsPath}/playlists`,
    request,
  );
  return response.data;
}

export async function getFavoriteGuitarTabs(): Promise<SavedGuitarTab[]> {
  const response = await axios.get<SavedGuitarTab[]>(favoritesPath);
  return response.data;
}

export async function getGuitarPlaylistSongs(
  playlistId: string,
): Promise<SavedGuitarTab[]> {
  const response = await axios.get<SavedGuitarTab[]>(
    `${playlistsPath}/${playlistId}/songs`,
  );
  return response.data;
}

export async function getYoutubeVideoDuration(videoId: string): Promise<number> {
  const response = await axios.get<{ durationSeconds: number }>(
    `${BASE_PATH}/api/videos/${videoId}/duration`,
  );
  return response.data.durationSeconds;
}

export async function getGuitarTabDevices(): Promise<GuitarTabDevice[]> {
  const response = await axios.get<GuitarTabDevice[]>(devicesPath);
  return response.data;
}

export async function createGuitarTabDevice(request: {
  deviceId: string;
  name: string;
}): Promise<GuitarPlaylistIdResponse> {
  const response = await axios.post<GuitarPlaylistIdResponse>(devicesPath, request);
  return response.data;
}

export async function getGuitarTabPlaybackSettings(request: {
  deviceId: string;
  url: string;
}): Promise<GuitarTabPlaybackSettings> {
  const response = await axios.get<GuitarTabPlaybackSettings>(playbackSettingsPath, {
    params: request,
  });
  return response.data;
}

export async function saveGuitarTabPlaybackSettings(
  request: GuitarTabPlaybackSettingsValues & { deviceId: string; tabUrl: string },
): Promise<void> {
  await axios.put(playbackSettingsPath, request);
}

export async function removeGuitarTabFromPlaylist(
  playlistId: string,
  songId: string,
): Promise<void> {
  await axios.delete(`${playlistsPath}/${playlistId}/songs/${songId}`);
}

export async function startPracticeSession(request: {
  sourceKind: GuitarPracticeSourceKind;
  playlistId?: string | null;
  sourceLabel: string;
  currentTabUrl: string;
  songName: string;
  artistName: string;
}): Promise<GuitarPlaylistIdResponse> {
  const response = await axios.post<GuitarPlaylistIdResponse>(
    practiceSessionsPath,
    request,
  );
  return response.data;
}

export async function getActivePracticeSession(): Promise<GuitarPracticeSession | null> {
  const response = await axios.get<GuitarPracticeSession | string | null>(
    `${practiceSessionsPath}/active`,
    {
      // 204 = no active session; empty 200 bodies also occur from Ok(null).
      validateStatus: (status) =>
        status === 200 || status === 204 || status === 404,
    },
  );

  if (response.status === 204 || response.status === 404) {
    return null;
  }

  const data = response.data;
  if (data == null || typeof data !== "object") {
    return null;
  }

  if (typeof data.id !== "string" || data.id.length === 0) {
    return null;
  }

  return data;
}

export async function getPracticeSessionHistory(): Promise<
  GuitarPracticeSession[]
> {
  const response = await axios.get<GuitarPracticeSession[]>(practiceSessionsPath);
  return response.data;
}

export async function finishPracticeSession(
  sessionId: string,
  request: { durationSeconds?: number | null; sessionDate?: string | null } = {},
): Promise<void> {
  await axios.post(`${practiceSessionsPath}/${sessionId}/finish`, request);
}

export async function cancelPracticeSession(sessionId: string): Promise<void> {
  await axios.delete(`${practiceSessionsPath}/${sessionId}`);
}

export async function updatePracticeSessionCurrentTab(
  sessionId: string,
  request: { tabUrl: string; songName: string; artistName: string },
): Promise<void> {
  await axios.put(`${practiceSessionsPath}/${sessionId}/current-tab`, request);
}

export async function pausePracticeSession(
  sessionId: string,
): Promise<GuitarPracticeSession> {
  const response = await axios.post<GuitarPracticeSession>(
    `${practiceSessionsPath}/${sessionId}/pause`,
  );
  return response.data;
}

export async function resumePracticeSession(
  sessionId: string,
): Promise<GuitarPracticeSession> {
  const response = await axios.post<GuitarPracticeSession>(
    `${practiceSessionsPath}/${sessionId}/resume`,
  );
  return response.data;
}

export async function heartbeatPracticeSession(
  sessionId: string,
): Promise<GuitarPracticeSession> {
  const response = await axios.post<GuitarPracticeSession>(
    `${practiceSessionsPath}/${sessionId}/heartbeat`,
  );
  return response.data;
}

export async function getPracticeOverview(
  startDate: string,
  endDate: string,
): Promise<GuitarPracticeOverview> {
  const response = await axios.get<GuitarPracticeOverview>(
    `${practicePath}/overview`,
    { params: { startDate, endDate } },
  );
  return response.data;
}

export async function getPracticeDurationHistory(
  overviewType: GuitarPracticeOverviewType,
  startDate: string,
  endDate: string,
): Promise<GuitarPracticeDurationHistoryItem[]> {
  const response = await axios.get<GuitarPracticeDurationHistoryItem[]>(
    `${practicePath}/duration-history`,
    { params: { overviewType, startDate, endDate } },
  );
  return response.data;
}

export async function getMostPlayedGuitarTabs(
  startDate: string,
  endDate: string,
  limit = 10,
): Promise<GuitarTabMostPlayed[]> {
  const response = await axios.get<GuitarTabMostPlayed[]>(
    `${practicePath}/most-played`,
    { params: { startDate, endDate, limit } },
  );
  return response.data;
}

export async function startGuitarTabPlay(request: {
  tabUrl: string;
  songName: string;
  artistName: string;
  practiceSessionId?: string | null;
}): Promise<GuitarPlaylistIdResponse> {
  const response = await axios.post<GuitarPlaylistIdResponse>(
    tabPlaysPath,
    request,
  );
  return response.data;
}

export async function endGuitarTabPlay(
  playId: string,
  durationSeconds?: number | null,
): Promise<void> {
  await axios.post(`${tabPlaysPath}/${playId}/end`, { durationSeconds });
}

function authHeaders(): HeadersInit {
  const auth = axios.defaults.headers.common.Authorization;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (typeof auth === "string" && auth.length > 0) {
    headers.Authorization = auth;
  }
  return headers;
}

export function endGuitarTabPlayKeepAlive(
  playId: string,
  durationSeconds: number,
): void {
  void fetch(`${tabPlaysPath}/${playId}/end`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ durationSeconds }),
    keepalive: true,
    credentials: "same-origin",
  });
}

export function pausePracticeSessionKeepAlive(sessionId: string): void {
  void fetch(`${practiceSessionsPath}/${sessionId}/pause`, {
    method: "POST",
    headers: authHeaders(),
    body: "{}",
    keepalive: true,
    credentials: "same-origin",
  });
}
