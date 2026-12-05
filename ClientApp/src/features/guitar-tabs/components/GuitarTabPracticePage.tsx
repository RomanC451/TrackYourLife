import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Play, Shuffle } from "lucide-react";

import PageCard from "@/components/common/PageCard";
import PageTitle from "@/components/common/PageTitle";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCustomQuery } from "@/hooks/useCustomQuery";

import { useGuitarTabPractice } from "../context/GuitarTabPracticeHostProvider";
import { currentPracticeSong } from "../lib/practiceSession";
import { guitarTabsQueryOptions } from "../queries/guitarTabsQueries";

type SourceChoice =
  | { kind: "favorites" }
  | { kind: "playlist"; playlistId: string };

function GuitarTabPracticePage() {
  const { session, start, end } = useGuitarTabPractice();
  const { query: favoritesQuery } = useCustomQuery(
    guitarTabsQueryOptions.favorites(),
  );
  const { query: playlistsQuery } = useCustomQuery(
    guitarTabsQueryOptions.playlists(),
  );
  const playlists = playlistsQuery.data ?? [];
  const [choice, setChoice] = useState<SourceChoice>({ kind: "favorites" });
  const [error, setError] = useState<string | null>(null);

  const playlistId =
    choice.kind === "playlist" ? choice.playlistId : "";
  const { query: playlistSongsQuery } = useCustomQuery({
    ...guitarTabsQueryOptions.playlistSongs(playlistId),
    enabled: choice.kind === "playlist" && playlistId.length > 0,
  });

  const selectedPlaylist = playlists.find(
    (playlist) => playlist.id === playlistId,
  );

  const pool = useMemo(() => {
    if (choice.kind === "favorites") {
      return favoritesQuery.data ?? [];
    }
    return playlistSongsQuery.data ?? [];
  }, [choice.kind, favoritesQuery.data, playlistSongsQuery.data]);

  const poolPending =
    choice.kind === "favorites"
      ? favoritesQuery.isPending
      : playlistSongsQuery.isPending;

  const current = session ? currentPracticeSong(session) : null;

  const begin = () => {
    setError(null);
    if (pool.length === 0) {
      setError(
        choice.kind === "favorites"
          ? "Add favorite tabs before starting practice."
          : "This playlist has no tabs yet.",
      );
      return;
    }

    const source =
      choice.kind === "favorites"
        ? { kind: "favorites" as const, label: "Favorites" }
        : {
            kind: "playlist" as const,
            playlistId,
            label: selectedPlaylist?.name ?? "Playlist",
          };

    const started = start(source, pool);
    if (!started) {
      setError("Couldn't start a practice session.");
    }
  };

  return (
    <PageCard>
      <PageTitle title="Practice" />
      <p className="max-w-xl text-sm text-muted-foreground">
        Start a practice session from Favorites or a playlist. The app opens a
        random tab, and a floating control lets you jump to another random song
        or end the session.
      </p>

      {session && current ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/10 p-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-primary uppercase">
              In progress · {session.source.label}
            </p>
            <p className="font-medium">{current.songName}</p>
            <p className="text-sm text-muted-foreground">{current.artistName}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild className="gap-2">
              <Link to="/guitar-tabs/tab" search={{ url: current.tabUrl }}>
                <Play className="size-4" />
                Continue
              </Link>
            </Button>
            <Button type="button" variant="outline" onClick={end}>
              End session
            </Button>
          </div>
        </div>
      ) : null}

      <div className="mt-8 grid max-w-md gap-4">
        <div className="grid gap-2">
          <Label htmlFor="practice-source">Practice from</Label>
          <Select
            value={
              choice.kind === "favorites"
                ? "favorites"
                : `playlist:${choice.playlistId}`
            }
            onValueChange={(value) => {
              setError(null);
              if (value === "favorites") {
                setChoice({ kind: "favorites" });
                return;
              }
              if (value.startsWith("playlist:")) {
                setChoice({
                  kind: "playlist",
                  playlistId: value.slice("playlist:".length),
                });
              }
            }}
          >
            <SelectTrigger id="practice-source">
              <SelectValue placeholder="Choose a source" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="favorites">
                Favorites
                {favoritesQuery.data
                  ? ` · ${favoritesQuery.data.length}`
                  : ""}
              </SelectItem>
              {playlists.map((playlist) => (
                <SelectItem
                  key={playlist.id}
                  value={`playlist:${playlist.id}`}
                >
                  {playlist.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <p className="text-sm text-muted-foreground">
          {poolPending
            ? "Loading songs…"
            : pool.length === 0
              ? "No songs in this source yet."
              : `${pool.length} song${pool.length === 1 ? "" : "s"} available.`}
        </p>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button
          type="button"
          className="w-fit gap-2"
          onClick={begin}
          disabled={poolPending || pool.length === 0}
        >
          <Shuffle className="size-4" />
          {session ? "Start new session" : "Start practice"}
        </Button>
      </div>
    </PageCard>
  );
}

export default GuitarTabPracticePage;
