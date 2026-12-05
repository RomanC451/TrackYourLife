import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  endGuitarTabPlay,
  endGuitarTabPlayKeepAlive,
  startGuitarTabPlay,
} from "../api/guitarTabsApi";
import { guitarPracticeQueryOptions } from "../queries/guitarPracticeQueries";

/** Starts a tab-play on mount and ends it on unmount / page close. */
export function useGuitarTabPlayTracker({
  tabUrl,
  songName,
  artistName,
  enabled,
}: {
  tabUrl: string;
  songName: string;
  artistName: string;
  enabled: boolean;
}) {
  const { data: practiceSession } = useQuery(guitarPracticeQueryOptions.active());
  const playIdRef = useRef<string | null>(null);
  const startedAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled || tabUrl.length === 0) {
      return;
    }

    let cancelled = false;
    playIdRef.current = null;
    startedAtRef.current = Date.now();

    void startGuitarTabPlay({
      tabUrl,
      songName,
      artistName,
      practiceSessionId: practiceSession?.id ?? null,
    })
      .then((created) => {
        if (cancelled) {
          void endGuitarTabPlay(created.id, 0);
          return;
        }
        playIdRef.current = created.id;
      })
      .catch(() => undefined);

    const endPlay = (keepalive: boolean) => {
      const playId = playIdRef.current;
      const startedAt = startedAtRef.current;
      if (playId == null || startedAt == null) {
        return;
      }
      const durationSeconds = Math.max(
        0,
        Math.floor((Date.now() - startedAt) / 1000),
      );
      playIdRef.current = null;
      startedAtRef.current = null;
      if (keepalive) {
        endGuitarTabPlayKeepAlive(playId, durationSeconds);
        return;
      }
      void endGuitarTabPlay(playId, durationSeconds).catch(() => undefined);
    };

    const onPageHide = () => endPlay(true);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      cancelled = true;
      window.removeEventListener("pagehide", onPageHide);
      endPlay(false);
    };
  }, [artistName, enabled, practiceSession?.id, songName, tabUrl]);
}
