import { queryOptions } from "@tanstack/react-query";

import { HabitsApi } from "@/services/openapi";

import { browserTimeZone } from "../lib/habitTime";

const habitsApi = new HabitsApi();

export const habitsQueryKeys = {
  all: ["habits"] as const,
  settings: ["habits", "settings"] as const,
  overview: ["habits", "overview"] as const,
  home: ["habits", "home"] as const,
};

export async function ensureHabitTimeZone() {
  const timeZoneId = browserTimeZone();
  const { data } = await habitsApi.getHabitSettings();
  if (data.timeZoneId !== timeZoneId) {
    await habitsApi.saveHabitTimeZone({ timeZoneId });
  }
}

export const habitsQueryOptions = {
  overview: queryOptions({
    queryKey: habitsQueryKeys.overview,
    queryFn: async () => {
      await ensureHabitTimeZone();
      const { data } = await habitsApi.getHabitsOverview();
      return data;
    },
  }),
  home: queryOptions({
    queryKey: habitsQueryKeys.home,
    queryFn: () => habitsApi.getHabitsHome().then((response) => response.data),
  }),
};
