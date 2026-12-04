import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useCustomQuery } from "@/hooks/useCustomQuery";

import type { GuitarTabContent } from "../api/guitarTabsApi";
import { applyRemoteVideoState } from "../lib/playbackSession";
import {
  setGuitarTabPlaybackSettings,
  useGuitarTabPlaybackSettings,
} from "../lib/playbackSettings";
import { rememberVideoDuration } from "../lib/videoDuration";
import {
  listenToPlayer,
  playerCommandType,
  playerFrameUrl,
  playerResetType,
  postPlayerCommand,
  postPlayerReset,
  readRemotePlaying,
} from "../lib/youtubePlayerBridge";
import { youtubePlayerSrc, youtubeVideoId } from "../lib/youtubeUrl";
import { useSetGuitarTabYoutubeMutation } from "../mutations/useSavedGuitarTabMutations";
import { guitarTabsQueryOptions } from "../queries/guitarTabsQueries";

export function GuitarTabSyncAudioControl() {
  const settings = useGuitarTabPlaybackSettings();

  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      <Checkbox
        checked={settings.syncVideo}
        onCheckedChange={(checked) =>
          setGuitarTabPlaybackSettings({ syncVideo: checked === true })
        }
        aria-label="Sync audio"
      />
      Sync scroll
    </label>
  );
}

export function GuitarTabYoutubePlayer({
  songName,
  artistName,
  suggestedUrl,
  savedUrl,
  canSaveVideo,
}: {
  songName: string;
  artistName: string;
  suggestedUrl: string | null;
  savedUrl: string | null;
  canSaveVideo: boolean;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const activeUrl = savedUrl ?? suggestedUrl;
  const embedTarget = youtubePlayerSrc(
    activeUrl,
    window.location.hostname,
    import.meta.env.VITE_APP_ORIGIN,
  );
  const embedUrl = embedTarget
    ? playerFrameUrl(embedTarget, window.location.origin)
    : null;

  useEffect(() => {
    const onCommand = (event: Event) => {
      const frame = frameRef.current;
      if (!frame) {
        return;
      }

      postPlayerCommand(
        frame,
        (event as CustomEvent<{ playing: boolean }>).detail.playing,
      );
    };
    const onMessage = (event: MessageEvent) => {
      const frame = frameRef.current;
      if (!frame || event.source !== frame.contentWindow) {
        return;
      }

      const playing = readRemotePlaying(event.data);
      if (playing == null) {
        return;
      }

      applyRemoteVideoState(playing);
    };

    const onReset = () => {
      const frame = frameRef.current;
      if (!frame) {
        return;
      }

      postPlayerReset(frame);
    };

    window.addEventListener(playerCommandType, onCommand);
    window.addEventListener(playerResetType, onReset);
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener(playerCommandType, onCommand);
      window.removeEventListener(playerResetType, onReset);
      window.removeEventListener("message", onMessage);
    };
  }, [embedUrl]);

  useEffect(() => {
    rememberVideoDuration(youtubeVideoId(activeUrl));
  }, [activeUrl]);

  if (embedUrl) {
    return (
      <div className="space-y-2">
        <iframe
          ref={frameRef}
          src={embedUrl}
          title={`${songName} by ${artistName}`}
          onLoad={(event) => {
            if (!event.currentTarget.src.includes("youtube-embed.html")) {
              listenToPlayer(event.currentTarget);
            }
          }}
          className="aspect-video w-full overflow-hidden rounded-lg bg-muted"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
        {!savedUrl && suggestedUrl && (
          <p className="text-xs text-muted-foreground">
            Playing the video linked on the tab.
          </p>
        )}
      </div>
    );
  }

  if (canSaveVideo) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-lg border border-dashed border-border/70 bg-muted/30 px-6 text-center">
        <p className="text-sm text-muted-foreground">
          No video yet. Paste a YouTube link below to play along.
        </p>
      </div>
    );
  }

  return (
    <div className="flex aspect-video w-full items-center justify-center rounded-lg border border-dashed border-border/70 bg-muted/30 px-6 text-center">
      <p className="text-sm text-muted-foreground">
        Favorite or add to a playlist to attach audio here.
      </p>
    </div>
  );
}

export function GuitarTabAudioButton({
  suggestedUrl,
  savedUrl,
  pending,
  onSave,
}: {
  suggestedUrl: string | null;
  savedUrl: string | null;
  pending: boolean;
  onSave: (youtubeUrl: string | null) => void;
}) {
  const [value, setValue] = useState(savedUrl ?? suggestedUrl ?? "");
  const [invalid, setInvalid] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    setValue(savedUrl ?? suggestedUrl ?? "");
    setInvalid(false);
  }, [savedUrl, suggestedUrl]);

  const openEditor = () => {
    setValue(savedUrl ?? suggestedUrl ?? "");
    setInvalid(false);
    setEditing(true);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = value.trim();
    if (next.length === 0) {
      onSave(null);
      setEditing(false);
      return;
    }

    if (!youtubeVideoId(next)) {
      setInvalid(true);
      return;
    }

    setInvalid(false);
    onSave(next);
    setEditing(false);
  };

  const editor = (
    <Dialog open={editing} onOpenChange={setEditing}>
      <DialogContent>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>{savedUrl ? "Edit audio" : "Add audio"}</DialogTitle>
            <DialogDescription>
              Paste a YouTube link for this song.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2 py-4">
            <Input
              aria-label="YouTube URL"
              placeholder="https://www.youtube.com/watch?v="
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setInvalid(false);
              }}
            />
            {invalid && (
              <p className="text-sm text-destructive">
                Enter a YouTube video link.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );

  if (!savedUrl) {
    return (
      <>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={openEditor}
        >
          Add audio
        </Button>
        {editor}
      </>
    );
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={openEditor}
      >
        Edit audio
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={pending}
        onClick={() => onSave(null)}
      >
        Remove
      </Button>
      {editor}
    </>
  );
}

export function GuitarTabAudioActions({ tab }: { tab: GuitarTabContent }) {
  const { query: savedQuery } = useCustomQuery(
    guitarTabsQueryOptions.savedTab(tab.tabUrl),
  );
  const mutation = useSetGuitarTabYoutubeMutation();
  const library = savedQuery.data;
  const canSave = Boolean(
    library && (library.isFavorite || library.playlistIds.length > 0),
  );

  if (!canSave) {
    return null;
  }

  return (
    <GuitarTabAudioButton
      suggestedUrl={tab.youtubeUrl}
      savedUrl={library?.youtubeUrl ?? null}
      pending={mutation.isPending}
      onSave={(youtubeUrl) => {
        mutation.mutate({
          tabUrl: tab.tabUrl,
          songName: tab.songName,
          artistName: tab.artistName,
          type: tab.type,
          youtubeUrl,
        });
      }}
    />
  );
}

function GuitarTabYoutube({ tab }: { tab: GuitarTabContent }) {
  const { query: savedQuery } = useCustomQuery(
    guitarTabsQueryOptions.savedTab(tab.tabUrl),
  );
  const library = savedQuery.data;
  const canSaveVideo = Boolean(
    library && (library.isFavorite || library.playlistIds.length > 0),
  );
  const suggestedUrl = tab.youtubeUrl;
  const savedUrl = library?.youtubeUrl ?? null;
  const hasVideo = Boolean(savedUrl ?? suggestedUrl);

  return (
    <section
      className="overflow-hidden rounded-xl border border-border/60 bg-card text-card-foreground shadow-sm"
      aria-label="Song audio"
    >
      <div className="space-y-3 p-3">
        <GuitarTabYoutubePlayer
          songName={tab.songName}
          artistName={tab.artistName}
          suggestedUrl={suggestedUrl}
          savedUrl={savedUrl}
          canSaveVideo={canSaveVideo}
        />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border/50 pt-3">
          <GuitarTabAudioActions tab={tab} />
          {hasVideo ? <GuitarTabSyncAudioControl /> : null}
          {!canSaveVideo && (
            <p className="text-xs text-muted-foreground">
              Save the song to unlock audio.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default GuitarTabYoutube;
