import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

import type { GuitarTabChord, GuitarTabChordShape, GuitarTabContent } from "../api/guitarTabsApi";
import {
  chordSpans,
  layoutTab,
  spanText,
  trimTabLine,
  wrapTabLine,
  type TabSpan,
} from "../lib/tabLines";
import { displayChordName, transposeGuitarChord } from "../lib/transposeChord";
import {
  setGuitarTabPlaybackSettings,
  useGuitarTabPlaybackSettings,
} from "../lib/playbackSettings";
import GuitarTabAutoscroll, { GuitarTabSpeed } from "./GuitarTabAutoscroll";
import GuitarTabDeviceSettingsBar from "./GuitarTabDeviceSettings";
import GuitarTabTranspose from "./GuitarTabTranspose";
import GuitarTunerDialog from "./GuitarTunerDialog";

function HorizontalScroll({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <ScrollAreaPrimitive.Root
      type="auto"
      className={cn("relative w-full min-w-0 overflow-hidden", className)}
    >
      <ScrollAreaPrimitive.Viewport className="w-full max-w-full min-w-0 rounded-[inherit] [&>div]:block!">
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar orientation="horizontal" className="px-3" />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

const stringGap = 12;
const fretGap = 16;
const diagramLeft = 18;
const diagramTop = 18;

function ChordDiagram({ chord }: { chord: GuitarTabChord }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    setIndex(0);
  }, [chord.name]);
  const count = chord.shapes.length;
  const current = count === 0 ? 0 : Math.min(index, count - 1);
  const shape = chord.shapes[current];
  if (!shape) {
    return null;
  }

  return (
    <figure className="flex shrink-0 flex-col items-center gap-1">
      <figcaption className="text-sm font-medium">{chord.name}</figcaption>
      <ChordShape shape={shape} />
      {count > 1 && (
        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-6"
            aria-label={`Previous ${chord.name} shape`}
            onClick={() => setIndex((value) => (value - 1 + count) % count)}
          >
            <ChevronLeft />
          </Button>
          <span className="min-w-12 text-center text-xs tabular-nums text-muted-foreground">
            {current + 1} of {count}
          </span>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-6"
            aria-label={`Next ${chord.name} shape`}
            onClick={() => setIndex((value) => (value + 1) % count)}
          >
            <ChevronRight />
          </Button>
        </div>
      )}
    </figure>
  );
}

function ChordShape({ shape }: { shape: GuitarTabChordShape }) {
  const lowToHigh = [...shape.frets].reverse();
  const fingers = [...(shape.fingers ?? [])].reverse();
  const start = shape.position > 0 ? shape.position : 1;
  const width = diagramLeft + stringGap * 5 + 10;
  const height = diagramTop + fretGap * 4 + 6;
  const barre =
    shape.barreFret != null &&
    shape.barreFromString != null &&
    shape.barreToString != null
      ? {
          fret: shape.barreFret,
          from: Math.min(shape.barreFromString, shape.barreToString),
          to: Math.max(shape.barreFromString, shape.barreToString),
          x1: diagramLeft + (5 - Math.max(shape.barreFromString, shape.barreToString)) * stringGap,
          x2: diagramLeft + (5 - Math.min(shape.barreFromString, shape.barreToString)) * stringGap,
          y: diagramTop + (shape.barreFret - start + 0.5) * fretGap,
        }
      : null;

  return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden
      >
        {shape.position > 0 && (
          <text
            x={2}
            y={diagramTop + fretGap * 0.7}
            fontSize={10}
            fill="currentColor"
          >
            {shape.position}
          </text>
        )}
        {Array.from({ length: 5 }, (_, fret) => (
          <line
            key={`fret-${fret}`}
            x1={diagramLeft}
            x2={diagramLeft + stringGap * 5}
            y1={diagramTop + fret * fretGap}
            y2={diagramTop + fret * fretGap}
            stroke="currentColor"
            strokeWidth={fret === 0 && shape.position === 0 ? 3 : 1}
          />
        ))}
        {lowToHigh.map((_, stringIndex) => (
          <line
            key={`string-${stringIndex}`}
            x1={diagramLeft + stringIndex * stringGap}
            x2={diagramLeft + stringIndex * stringGap}
            y1={diagramTop}
            y2={diagramTop + fretGap * 4}
            stroke="currentColor"
          />
        ))}
        {barre && (
          <line
            x1={barre.x1}
            x2={barre.x2}
            y1={barre.y}
            y2={barre.y}
            stroke="currentColor"
            strokeWidth={10}
            strokeLinecap="round"
          />
        )}
        {lowToHigh.map((fret, stringIndex) => {
          const x = diagramLeft + stringIndex * stringGap;
          if (fret < 0) {
            return (
              <text
                key={stringIndex}
                x={x}
                y={diagramTop - 4}
                textAnchor="middle"
                fontSize={10}
                fill="currentColor"
              >
                x
              </text>
            );
          }

          if (fret === 0) {
            return (
              <circle
                key={stringIndex}
                cx={x}
                cy={diagramTop - 6}
                r={3}
                fill="none"
                stroke="currentColor"
              />
            );
          }

          const ugString = 5 - stringIndex;
          if (
            barre != null &&
            fret === barre.fret &&
            ugString >= barre.from &&
            ugString <= barre.to
          ) {
            return null;
          }

          const finger = fingers[stringIndex] ?? 0;
          const cy = diagramTop + (fret - start + 0.5) * fretGap;

          return (
            <g key={stringIndex}>
              <circle cx={x} cy={cy} r={6} className="fill-amber-400" />
              {finger > 0 && (
                <text
                  x={x}
                  y={cy}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={8}
                  className="fill-black"
                >
                  {finger}
                </text>
              )}
            </g>
          );
        })}
      </svg>
  );
}

function ChordSpans({ spans }: { spans: TabSpan[] }) {
  return spans.map((span, index) =>
    span.chord ? (
      <span key={index} className="text-amber-400">
        {span.text}
      </span>
    ) : (
      <span key={index}>{span.text}</span>
    ),
  );
}

function TabRows({
  spans,
  lyric,
  columns,
  chordsOnly = false,
}: {
  spans: TabSpan[];
  lyric: string;
  columns: number;
  chordsOnly?: boolean;
}) {
  const rows = wrapTabLine(spans, lyric, columns)
    .map(trimTabLine)
    .filter((row) => spanText(row.chord).length > 0 || row.lyric.length > 0);

  return rows.map((row, index) => (
    <div key={index}>
      {spanText(row.chord).length > 0 && (
        <div className="whitespace-pre">
          <ChordSpans spans={row.chord} />
        </div>
      )}
      {!chordsOnly && row.lyric.length > 0 && (
        <div className="whitespace-pre">{row.lyric}</div>
      )}
    </div>
  ));
}

function useSheetColumns() {
  const ref = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    let active = true;
    const update = () => {
      const probe = element.querySelector("[data-tab-probe]");
      const charWidth = probe?.getBoundingClientRect().width ?? 0;
      if (!active || charWidth <= 0) {
        return;
      }

      setColumns(Math.max(1, Math.floor(element.clientWidth / charWidth)));
    };

    update();
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(update);
    observer?.observe(element);
    void document.fonts?.ready.then(() => {
      if (active) {
        update();
      }
    });

    return () => {
      active = false;
      observer?.disconnect();
    };
  }, []);

  return [ref, columns] as const;
}

function tuningLabel(tab: GuitarTabContent) {
  if (tab.tuning == null) {
    return null;
  }
  if (tab.tuningName && tab.tuningName !== "Standard") {
    return `${tab.tuningName} (${tab.tuning})`;
  }
  return tab.tuning;
}

function PerformanceMeta({
  tonality,
  capo,
  tuning,
  tuningNotes,
  tuningName,
}: {
  tonality: string | null;
  capo: number | null;
  tuning: string | null;
  tuningNotes: string | null;
  tuningName: string | null;
}) {
  const chips = [
    tonality ? { key: "key", label: `Key ${tonality}` } : null,
    capo != null ? { key: "capo", label: `Capo ${capo}` } : null,
    tuning ? { key: "tuning", label: tuning } : null,
  ].filter((chip): chip is { key: string; label: string } => chip != null);

  if (chips.length === 0 && tuningNotes == null) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <Badge
          key={chip.key}
          variant="secondary"
          className="font-normal text-muted-foreground"
        >
          {chip.label}
        </Badge>
      ))}
      {tuningNotes != null && (
        <GuitarTunerDialog
          tuningNotes={tuningNotes}
          tuningName={tuningName}
          capo={capo}
        />
      )}
    </div>
  );
}

function GuitarTabContentView({
  tab,
  actions,
  player,
}: {
  tab: GuitarTabContent;
  actions?: ReactNode;
  player?: ReactNode;
}) {
  const [semitones, setSemitones] = useState(0);
  const [useFlats, setUseFlats] = useState(false);
  const [speed, setSpeed] = useState(0.2);
  const playbackSettings = useGuitarTabPlaybackSettings();
  const [sheetRef, columns] = useSheetColumns();
  const blocks = layoutTab(tab.content);
  const tonality = tab.tonality
    ? displayChordName(tab.tonality, semitones, useFlats)
    : null;
  const chords = tab.chords.map((chord) =>
    transposeGuitarChord(chord, semitones, useFlats),
  );
  const tuning = tuningLabel(tab);

  return (
    <div className="flex flex-col gap-5 sm:gap-8">
      <header className="flex flex-col gap-4 border-b border-border/50 pb-5 sm:flex-row sm:items-start sm:justify-between sm:pb-6">
        <div className="min-w-0 space-y-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-4xl">
              {tab.songName}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
              {tab.artistName}
              <span className="mx-1.5 text-border">·</span>
              {tab.type}
            </p>
          </div>
          <PerformanceMeta
            tonality={tonality}
            capo={tab.capo}
            tuning={tuning}
            tuningNotes={tab.tuning}
            tuningName={tab.tuningName}
          />
        </div>
        {actions && (
          <div className="shrink-0 self-start" aria-label="Library">
            {actions}
          </div>
        )}
      </header>

      <div className="grid items-start gap-5 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="order-2 flex min-w-0 flex-col gap-4 sm:gap-6 lg:order-1">
          {chords.length > 0 && (
            <HorizontalScroll className="rounded-xl bg-muted/35">
              <div className="flex w-max items-start gap-5 px-3 py-3 pb-4 sm:px-4">
                {chords.map((chord, index) => (
                  <ChordDiagram key={`${chord.name}-${index}`} chord={chord} />
                ))}
              </div>
            </HorizontalScroll>
          )}

          <div
            className="sticky top-0 z-10 rounded-xl border border-border/60 bg-background/90 px-2 py-2 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/75"
            aria-label="Practice controls"
          >
            <div className="flex flex-wrap items-center gap-2">
              <GuitarTabAutoscroll speed={speed} onSpeedChange={setSpeed} />
              <GuitarTabSpeed speed={speed} onSpeedChange={setSpeed} />
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox
                  checked={playbackSettings.autoscroll}
                  onCheckedChange={(checked) =>
                    setGuitarTabPlaybackSettings({ autoscroll: checked === true })
                  }
                  aria-label="Enable autoscroll"
                />
                Enable autoscroll
              </label>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <GuitarTabTranspose
                  semitones={semitones}
                  useFlats={useFlats}
                  onSemitonesChange={setSemitones}
                  onUseFlatsChange={setUseFlats}
                />
                <GuitarTabDeviceSettingsBar
                  tabUrl={tab.tabUrl}
                  speed={speed}
                  semitones={semitones}
                  useFlats={useFlats}
                  autoscroll={playbackSettings.autoscroll}
                  syncVideo={playbackSettings.syncVideo}
                  onApply={(settings) => {
                    setSpeed(settings.speed);
                    setSemitones(settings.semitones);
                    setUseFlats(settings.useFlats);
                    setGuitarTabPlaybackSettings({
                      autoscroll: settings.autoscroll,
                      syncVideo: settings.syncVideo,
                    });
                  }}
                />
              </div>
            </div>
          </div>

          <div
            ref={sheetRef}
            className="relative w-full min-w-0 overflow-x-clip font-mono text-[13px] leading-6 sm:text-sm sm:leading-7"
          >
            <span
              data-tab-probe=""
              className="pointer-events-none invisible absolute font-mono text-sm"
              aria-hidden
            >
              0
            </span>
            {blocks.map((block, index) => {
              if (block.kind === "blank") {
                return <div key={index} className="h-5" />;
              }

              if (block.kind === "section") {
                return (
                  <div
                    key={index}
                    className="mb-2 mt-6 border-b border-border/40 pb-1 font-sans text-sm font-semibold tracking-wide text-muted-foreground first:mt-0"
                  >
                    {block.title}
                  </div>
                );
              }

              if (block.kind === "staff") {
                return (
                  <div key={index} className="overflow-x-auto whitespace-pre">
                    {block.text}
                  </div>
                );
              }

              if (block.kind === "text") {
                return (
                  <div key={index} className="whitespace-pre-wrap">
                    {block.text}
                  </div>
                );
              }

              const line = block.kind === "pair" ? block.chordLine : block.line;
              const spans = chordSpans(line, semitones, useFlats);
              return (
                <TabRows
                  key={index}
                  spans={spans}
                  lyric={block.kind === "pair" ? block.lyricLine : spanText(spans)}
                  columns={columns}
                  chordsOnly={block.kind === "chords"}
                />
              );
            })}
          </div>
        </div>
        {player && (
          <aside className="order-1 lg:sticky lg:top-4 lg:order-2 lg:self-start">
            {player}
          </aside>
        )}
      </div>
    </div>
  );
}

export default GuitarTabContentView;
