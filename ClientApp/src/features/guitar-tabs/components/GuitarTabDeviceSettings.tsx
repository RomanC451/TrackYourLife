import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MonitorSmartphone } from "lucide-react";
import { useLocalStorage } from "usehooks-ts";
import { v4 as uuidv4 } from "uuid";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import type { GuitarTabPlaybackSettingsValues } from "../api/guitarTabsApi";
import { resetGuitarTabPlaybackSettings } from "../lib/playbackSettings";
import {
  useCreateGuitarTabDeviceMutation,
  useSaveGuitarTabPlaybackSettingsMutation,
} from "../mutations/useGuitarTabDeviceMutations";
import { guitarTabsQueryOptions } from "../queries/guitarTabsQueries";

const defaultSettings: GuitarTabPlaybackSettingsValues = {
  speed: 0.2,
  semitones: 0,
  useFlats: false,
  autoscroll: true,
  syncVideo: true,
};

function sameSettings(
  left: GuitarTabPlaybackSettingsValues,
  right: GuitarTabPlaybackSettingsValues,
) {
  return (
    Math.round(left.speed * 10) === Math.round(right.speed * 10) &&
    left.semitones === right.semitones &&
    left.useFlats === right.useFlats &&
    left.autoscroll === right.autoscroll &&
    left.syncVideo === right.syncVideo
  );
}

function GuitarTabDeviceSettingsBar({
  tabUrl,
  speed,
  semitones,
  useFlats,
  autoscroll,
  syncVideo,
  onApply,
}: {
  tabUrl: string;
  speed: number;
  semitones: number;
  useFlats: boolean;
  autoscroll: boolean;
  syncVideo: boolean;
  onApply: (settings: GuitarTabPlaybackSettingsValues) => void;
}) {
  const [deviceId] = useLocalStorage("deviceId", uuidv4(), {
    serializer: (value) => value,
    deserializer: (value) => value,
  });
  const devicesQuery = useQuery(guitarTabsQueryOptions.devices());
  const namedDevices = devicesQuery.data ?? [];
  const devices = namedDevices.some((device) => device.deviceId === deviceId)
    ? namedDevices
    : [{ deviceId, name: "This browser" }, ...namedDevices];
  const [selectedId, setSelectedId] = useState(deviceId);
  const [saved, setSaved] = useState<GuitarTabPlaybackSettingsValues | null>(
    null,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const appliedKey = useRef<string | null>(null);
  const onApplyRef = useRef(onApply);
  onApplyRef.current = onApply;
  const createDevice = useCreateGuitarTabDeviceMutation();
  const saveSettings = useSaveGuitarTabPlaybackSettingsMutation();
  const settingsQuery = useQuery({
    ...guitarTabsQueryOptions.playbackSettings(selectedId, tabUrl),
    enabled: selectedId.length > 0 && tabUrl.length > 0,
  });

  useLayoutEffect(() => {
    resetGuitarTabPlaybackSettings();
    appliedKey.current = null;
    setSaved(null);
  }, [selectedId, tabUrl]);

  const current = { speed, semitones, useFlats, autoscroll, syncVideo };
  const selected = devices.find((device) => device.deviceId === selectedId);
  const currentDeviceSaved = namedDevices.some(
    (device) => device.deviceId === deviceId,
  );
  const dirty = !sameSettings(saved ?? defaultSettings, current);
  const triggerLabel = selected?.name ?? "Device";

  useEffect(() => {
    if (!settingsQuery.isSuccess || !settingsQuery.data) {
      return;
    }

    const key = `${selectedId}:${tabUrl}`;
    if (appliedKey.current === key) {
      return;
    }

    appliedKey.current = key;
    const settings = {
      speed: settingsQuery.data.speed,
      semitones: settingsQuery.data.semitones,
      useFlats: settingsQuery.data.useFlats,
      autoscroll: settingsQuery.data.autoscroll,
      syncVideo: settingsQuery.data.syncVideo,
    };
    setSaved(settings);
    onApplyRef.current(settings);
  }, [selectedId, settingsQuery.data, settingsQuery.isSuccess, tabUrl]);

  const selectDevice = (id: string) => {
    appliedKey.current = null;
    setSelectedId(id);
    setSaved(null);
  };

  const save = async () => {
    await saveSettings.mutateAsync({
      deviceId: selectedId,
      tabUrl,
      ...current,
    });
    setSaved(current);
  };

  const create = async (name: string) => {
    await createDevice.mutateAsync({ deviceId, name });
    setSelectedId(deviceId);
    setDialogOpen(false);
  };

  return (
    <div className="flex shrink-0 items-center gap-2">
      {dirty && (
        <Button
          type="button"
          size="sm"
          className="h-8"
          onClick={() => void save()}
          disabled={saveSettings.isPending || createDevice.isPending}
        >
          Save settings
        </Button>
      )}
      <TooltipProvider delayDuration={400}>
        <Popover open={open} onOpenChange={setOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label="Device"
                  className="relative h-8 gap-1.5 border-border/70 bg-muted/45 px-2.5"
                >
                  <MonitorSmartphone className="size-4 shrink-0" />
                  <span className="text-xs">{triggerLabel}</span>
                  {dirty ? (
                    <span
                      className="size-1.5 rounded-full bg-primary"
                      aria-hidden
                    />
                  ) : null}
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent>Playback settings for this tab</TooltipContent>
          </Tooltip>
        <PopoverContent align="end" className="w-80 space-y-4">
          <div className="space-y-1">
            <p className="text-sm font-medium">Tab settings</p>
            <p className="text-xs text-muted-foreground">
              Speed, transpose, flats, autoscroll, and sync scroll are saved for
              this tab on the selected device.
            </p>
          </div>
          {namedDevices.length > 0 ? (
            <div className="space-y-2">
              <Label htmlFor="guitar-tab-device">Device</Label>
              <Select value={selectedId} onValueChange={selectDevice}>
                <SelectTrigger id="guitar-tab-device" aria-label="Device">
                  <SelectValue placeholder="Select a device">
                    {selected?.name}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="z-[110]">
                  {devices.map((device) => (
                    <SelectItem key={device.deviceId} value={device.deviceId}>
                      {device.name}
                      {device.deviceId === deviceId ? " · this device" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Name this browser as a device if you want to switch between named
              devices. Settings still save for this browser and tab.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {devicesQuery.isFetched && !currentDeviceSaved && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDialogOpen(true)}
              >
                New device
              </Button>
            )}
            {dirty && (
              <>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void save()}
                  disabled={saveSettings.isPending || createDevice.isPending}
                >
                  Save settings
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => onApply(saved ?? defaultSettings)}
                >
                  Reset settings
                </Button>
              </>
            )}
          </div>
          {selected && selected.deviceId !== deviceId && (
            <p className="text-xs text-muted-foreground">
              Using settings from {selected.name} for this tab.
            </p>
          )}
        </PopoverContent>
        </Popover>
      </TooltipProvider>
      {dialogOpen && (
        <NewDeviceDialog
          pending={createDevice.isPending}
          onOpenChange={setDialogOpen}
          onCreate={create}
        />
      )}
    </div>
  );
}

function NewDeviceDialog({
  pending,
  onOpenChange,
  onCreate,
}: {
  pending: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (name: string) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Name is required.");
      return;
    }

    try {
      await onCreate(trimmed);
    } catch {
      setError("Couldn't save this device.");
    }
  };

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New device</DialogTitle>
          <DialogDescription>
            This name is saved with this browser, using the same device as
            sign-in. Playback settings stay specific to each tab on this device.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="guitar-tab-device-name">Name</Label>
          <Input
            id="guitar-tab-device-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoFocus
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button type="button" onClick={() => void submit()} disabled={pending}>
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default GuitarTabDeviceSettingsBar;
