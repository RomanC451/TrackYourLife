import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  cancelPracticeSession,
  finishPracticeSession,
  heartbeatPracticeSession,
  pausePracticeSession,
  resumePracticeSession,
  startPracticeSession,
  updatePracticeSessionCurrentTab,
  type GuitarPracticeSourceKind,
} from "../api/guitarTabsApi";
import { guitarPracticeQueryKeys } from "../queries/guitarPracticeQueries";

export function useStartPracticeSessionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: {
      sourceKind: GuitarPracticeSourceKind;
      playlistId?: string | null;
      sourceLabel: string;
      currentTabUrl: string;
      songName: string;
      artistName: string;
    }) => startPracticeSession(request),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: guitarPracticeQueryKeys.all,
      });
    },
  });
}

export function useFinishPracticeSessionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionId,
      durationSeconds,
    }: {
      sessionId: string;
      durationSeconds?: number | null;
    }) => finishPracticeSession(sessionId, { durationSeconds }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: guitarPracticeQueryKeys.all,
      });
    },
  });
}

export function useCancelPracticeSessionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => cancelPracticeSession(sessionId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: guitarPracticeQueryKeys.all,
      });
    },
  });
}

export function useUpdatePracticeCurrentTabMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      sessionId,
      tabUrl,
      songName,
      artistName,
    }: {
      sessionId: string;
      tabUrl: string;
      songName: string;
      artistName: string;
    }) =>
      updatePracticeSessionCurrentTab(sessionId, {
        tabUrl,
        songName,
        artistName,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: guitarPracticeQueryKeys.active,
      });
    },
  });
}

export function usePausePracticeSessionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => pausePracticeSession(sessionId),
    onSuccess: async (session) => {
      queryClient.setQueryData(guitarPracticeQueryKeys.active, session);
    },
  });
}

export function useResumePracticeSessionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => resumePracticeSession(sessionId),
    onSuccess: async (session) => {
      queryClient.setQueryData(guitarPracticeQueryKeys.active, session);
    },
  });
}

export function useHeartbeatPracticeSessionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => heartbeatPracticeSession(sessionId),
    onSuccess: async (session) => {
      queryClient.setQueryData(guitarPracticeQueryKeys.active, session);
    },
  });
}
