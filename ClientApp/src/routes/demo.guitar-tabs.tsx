import { Link, createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import PageCard from "@/components/common/PageCard";
import PageTitle from "@/components/common/PageTitle";
import { authModes } from "@/features/authentication/data/enums";
import type { GuitarTabContent } from "@/features/guitar-tabs/api/guitarTabsApi";
import GuitarTabContentView from "@/features/guitar-tabs/components/GuitarTabContent";
import GuitarTuner from "@/features/guitar-tabs/components/GuitarTuner";
import { guitarTabsQueryKeys } from "@/features/guitar-tabs/queries/guitarTabsQueries";

const sampleTab: GuitarTabContent = {
  id: 1,
  songName: "Sample Drop D Song",
  artistName: "Preview Band",
  type: "Chords",
  tonality: "Dm",
  tuningName: "Drop D",
  tuning: "D A D G B E",
  capo: 2,
  rating: 4.8,
  votes: 12,
  content:
    "[Intro]\n[ch]Dm[/ch]  [ch]C[/ch]  [ch]Bb[/ch]  [ch]A[/ch]\n[Verse 1]\n[ch]Dm[/ch] Sample lyric line for the preview\n[ch]C[/ch]  Another line under the chords\n[Chorus]\n[ch]Bb[/ch]  [ch]A[/ch]  [ch]Dm[/ch]",
  tabUrl: "https://example.com/tab/sample-drop-d",
  chords: [
    {
      name: "Dm",
      shapes: [
        {
          frets: [1, 3, 2, 0, 0, -1],
          fingers: [1, 3, 2, 0, 0, 0],
          position: 0,
          barreFret: null,
          barreFromString: null,
          barreToString: null,
          barreFinger: null,
        },
      ],
    },
    {
      name: "C",
      shapes: [
        {
          frets: [0, 1, 0, 2, 3, -1],
          fingers: [0, 1, 0, 2, 3, 0],
          position: 0,
          barreFret: null,
          barreFromString: null,
          barreToString: null,
          barreFinger: null,
        },
      ],
    },
  ],
  youtubeUrl: null,
};

export const Route = createFileRoute("/demo/guitar-tabs")({
  component: GuitarTabsDemoPage,
});

function GuitarTabsDemoPage() {
  const queryClient = useQueryClient();

  useEffect(() => {
    queryClient.setQueryData(guitarTabsQueryKeys.devices(), []);
  }, [queryClient]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageCard>
        <div className="flex flex-col gap-2 border-b border-border/60 pb-4">
          <PageTitle title="Guitar tabs preview" />
          <p className="text-sm text-muted-foreground">
            Sample data for the tuner silence-hold and tab Tune dialog. Mic
            access works in a secure context; the meter still holds the last
            note between detections.
          </p>
          <div className="flex flex-wrap gap-3 text-sm">
            <a href="#tab-preview" className="underline underline-offset-4">
              Tab page
            </a>
            <a href="#tuner-preview" className="underline underline-offset-4">
              Full tuner
            </a>
            <Link
              to="/auth"
              search={{ authMode: authModes.logIn }}
              className="underline underline-offset-4"
            >
              Sign-in (needs backend)
            </Link>
          </div>
        </div>

        <section id="tab-preview" className="scroll-mt-6 py-4">
          <GuitarTabContentView tab={sampleTab} />
        </section>

        <section id="tuner-preview" className="scroll-mt-6 border-t border-border/60 py-6">
          <h2 className="mb-2 text-xl font-semibold">Full tuner page</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Same component as `/guitar-tabs/tuner`, with custom-tuning controls.
          </p>
          <GuitarTuner />
        </section>
      </PageCard>
    </div>
  );
}
