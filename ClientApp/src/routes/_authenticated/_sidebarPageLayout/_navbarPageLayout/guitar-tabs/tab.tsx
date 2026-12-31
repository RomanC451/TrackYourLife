import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import PageCard from "@/components/common/PageCard";
import GuitarTabContentView from "@/features/guitar-tabs/components/GuitarTabContent";
import GuitarTabSaveActions from "@/features/guitar-tabs/components/GuitarTabSaveActions";
import GuitarTabYoutube from "@/features/guitar-tabs/components/GuitarTabYoutube";
import { useGuitarTabPractice } from "@/features/guitar-tabs/context/GuitarTabPracticeHostProvider";
import { useGuitarTabPlayTracker } from "@/features/guitar-tabs/hooks/useGuitarTabPlayTracker";
import { guitarTabsQueryOptions } from "@/features/guitar-tabs/queries/guitarTabsQueries";
import { useCustomQuery } from "@/hooks/useCustomQuery";

export const Route = createFileRoute(
  "/_authenticated/_sidebarPageLayout/_navbarPageLayout/guitar-tabs/tab",
)({
  validateSearch: z.object({
    url: z.string().catch(""),
  }),
  component: GuitarTabPage,
});

function GuitarTabPage() {
  const { url } = Route.useSearch();
  const { ensureOnTab, leaveTab } = useGuitarTabPractice();
  const {
    query: { data, isError, isPending },
  } = useCustomQuery({
    ...guitarTabsQueryOptions.tab(url),
    enabled: url.length > 0,
  });

  useGuitarTabPlayTracker({
    tabUrl: data?.tabUrl ?? url,
    songName: data?.songName ?? "",
    artistName: data?.artistName ?? "",
    enabled: data != null,
  });

  useEffect(() => {
    if (data == null) {
      return;
    }
    void ensureOnTab({
      tabUrl: data.tabUrl,
      songName: data.songName,
      artistName: data.artistName,
    });
    return () => {
      leaveTab();
    };
  }, [data, ensureOnTab, leaveTab]);

  return (
    <PageCard>
      {url.length === 0 && (
        <p className="py-12 text-center text-muted-foreground">
          Choose a tab from search.
        </p>
      )}
      {url.length > 0 && isPending && (
        <p className="py-12 text-center text-muted-foreground">Loading tab…</p>
      )}
      {url.length > 0 && isError && (
        <p className="py-12 text-center text-muted-foreground">
          This tab is not available to view.
        </p>
      )}
      {data && (
        <GuitarTabContentView
          key={data.tabUrl}
          tab={data}
          actions={<GuitarTabSaveActions tab={data} />}
          player={<GuitarTabYoutube tab={data} />}
        />
      )}
    </PageCard>
  );
}
