import { keepPreviousData, queryOptions } from "@tanstack/react-query";

import {
  getActivePracticeSession,
  getMostPlayedGuitarTabs,
  getPracticeDurationHistory,
  getPracticeOverview,
  getPracticeSessionHistory,
  type GuitarPracticeOverviewType,
} from "../api/guitarTabsApi";

export const guitarPracticeQueryKeys = {
  all: ["guitar-practice"] as const,
  active: ["guitar-practice", "active"] as const,
  history: ["guitar-practice", "history"] as const,
  overview: (startDate: string, endDate: string) =>
    ["guitar-practice", "overview", startDate, endDate] as const,
  durationHistory: (
    overviewType: GuitarPracticeOverviewType,
    startDate: string,
    endDate: string,
  ) =>
    [
      "guitar-practice",
      "duration-history",
      overviewType,
      startDate,
      endDate,
    ] as const,
  mostPlayed: (startDate: string, endDate: string, limit: number) =>
    ["guitar-practice", "most-played", startDate, endDate, limit] as const,
};

export const guitarPracticeQueryOptions = {
  active: () =>
    queryOptions({
      queryKey: guitarPracticeQueryKeys.active,
      queryFn: getActivePracticeSession,
    }),
  history: () =>
    queryOptions({
      queryKey: guitarPracticeQueryKeys.history,
      queryFn: getPracticeSessionHistory,
    }),
  overview: (startDate: string, endDate: string) =>
    queryOptions({
      queryKey: guitarPracticeQueryKeys.overview(startDate, endDate),
      queryFn: () => getPracticeOverview(startDate, endDate),
      placeholderData: keepPreviousData,
    }),
  durationHistory: (
    overviewType: GuitarPracticeOverviewType,
    startDate: string,
    endDate: string,
  ) =>
    queryOptions({
      queryKey: guitarPracticeQueryKeys.durationHistory(
        overviewType,
        startDate,
        endDate,
      ),
      queryFn: () =>
        getPracticeDurationHistory(overviewType, startDate, endDate),
      placeholderData: keepPreviousData,
    }),
  mostPlayed: (startDate: string, endDate: string, limit = 10) =>
    queryOptions({
      queryKey: guitarPracticeQueryKeys.mostPlayed(startDate, endDate, limit),
      queryFn: () => getMostPlayedGuitarTabs(startDate, endDate, limit),
      placeholderData: keepPreviousData,
    }),
};
