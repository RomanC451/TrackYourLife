import { useCustomMutation } from "@/hooks/useCustomMutation";
import {
  HabitsApi,
  type CreateBadHabitRequest,
  type CreateGoodHabitRequest,
  type UpdateBadHabitRequest,
  type UpdateGoodHabitRequest,
} from "@/services/openapi";

import { habitsQueryKeys } from "../queries/habitsQueries";

const habitsApi = new HabitsApi();

const invalidateHabits = [habitsQueryKeys.all];

export function useCreateGoodHabitMutation() {
  return useCustomMutation({
    mutationFn: (body: CreateGoodHabitRequest) =>
      habitsApi.createGoodHabit(body).then((response) => response.data),
    meta: {
      invalidateQueries: invalidateHabits,
      onSuccessToast: { type: "success", message: "Good habit added." },
    },
  });
}

export function useCreateBadHabitMutation() {
  return useCustomMutation({
    mutationFn: (body: CreateBadHabitRequest) =>
      habitsApi.createBadHabit(body).then((response) => response.data),
    meta: {
      invalidateQueries: invalidateHabits,
      onSuccessToast: { type: "success", message: "Bad habit added." },
    },
  });
}

export function useUpdateGoodHabitMutation() {
  return useCustomMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateGoodHabitRequest }) =>
      habitsApi.updateGoodHabit(id, body).then((response) => response.data),
    meta: {
      invalidateQueries: invalidateHabits,
      onSuccessToast: { type: "success", message: "Habit updated." },
    },
  });
}

export function useUpdateBadHabitMutation() {
  return useCustomMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateBadHabitRequest }) =>
      habitsApi.updateBadHabit(id, body).then((response) => response.data),
    meta: {
      invalidateQueries: invalidateHabits,
      onSuccessToast: { type: "success", message: "Habit updated." },
    },
  });
}

export function useDeleteHabitMutation() {
  return useCustomMutation({
    mutationFn: (id: string) =>
      habitsApi.deleteHabit(id).then((response) => response.data),
    meta: {
      invalidateQueries: invalidateHabits,
      onSuccessToast: { type: "success", message: "Habit deleted." },
    },
  });
}

export function useCheckOffHabitTimeMutation() {
  return useCustomMutation({
    mutationFn: ({ id, time }: { id: string; time: string }) =>
      habitsApi
        .checkOffHabitTime(id, { time })
        .then((response) => response.data),
    meta: { invalidateQueries: invalidateHabits },
  });
}

export function useUndoHabitCheckOffMutation() {
  return useCustomMutation({
    mutationFn: ({ id, time }: { id: string; time: string }) =>
      habitsApi
        .undoHabitCheckOff(id, { time })
        .then((response) => response.data),
    meta: { invalidateQueries: invalidateHabits },
  });
}

export function useUndoTodaysHabitCheckOffsMutation() {
  return useCustomMutation({
    mutationFn: (id: string) =>
      habitsApi.undoTodaysHabitCheckOffs(id).then((response) => response.data),
    meta: {
      invalidateQueries: invalidateHabits,
      onSuccessToast: { type: "success", message: "Today's check-offs undone." },
    },
  });
}

export function useRecordHabitSlipMutation() {
  return useCustomMutation({
    mutationFn: ({
      id,
      slippedAtUtc,
    }: {
      id: string;
      slippedAtUtc?: string;
    }) =>
      habitsApi
        .recordHabitSlip(id, { slippedAtUtc })
        .then((response) => response.data),
    meta: {
      invalidateQueries: invalidateHabits,
      onSuccessToast: { type: "success", message: "Slip recorded." },
    },
  });
}

export function useUndoLatestHabitSlipMutation() {
  return useCustomMutation({
    mutationFn: (id: string) =>
      habitsApi.undoLatestHabitSlip(id).then((response) => response.data),
    meta: {
      invalidateQueries: invalidateHabits,
      onSuccessToast: { type: "success", message: "Latest slip undone." },
    },
  });
}
