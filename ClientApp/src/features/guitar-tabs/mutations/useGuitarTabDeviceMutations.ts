import { useCustomMutation } from "@/hooks/useCustomMutation";

import {
  createGuitarTabDevice,
  saveGuitarTabPlaybackSettings,
  type GuitarTabPlaybackSettingsValues,
} from "../api/guitarTabsApi";
import { guitarTabsQueryKeys } from "../queries/guitarTabsQueries";

export function useCreateGuitarTabDeviceMutation() {
  return useCustomMutation({
    mutationFn: (request: { deviceId: string; name: string }) =>
      createGuitarTabDevice(request),
    meta: {
      onSuccessToast: { message: "Device saved", type: "success" },
      invalidateQueries: [guitarTabsQueryKeys.devices()],
      awaitInvalidationQuery: guitarTabsQueryKeys.devices(),
    },
  });
}

export function useSaveGuitarTabPlaybackSettingsMutation() {
  return useCustomMutation({
    mutationFn: (
      request: GuitarTabPlaybackSettingsValues & {
        deviceId: string;
        tabUrl: string;
      },
    ) => saveGuitarTabPlaybackSettings(request),
    meta: {
      onSuccessToast: { message: "Settings saved", type: "success" },
      invalidateQueries: [guitarTabsQueryKeys.playbackSettingsAll()],
    },
  });
}
