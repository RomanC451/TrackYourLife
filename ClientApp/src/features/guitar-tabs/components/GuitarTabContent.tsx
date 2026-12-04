import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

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
import GuitarTabAutoscroll from "./GuitarTabAutoscroll";
import GuitarTabDeviceSettingsBar from "./GuitarTabDeviceSettings";
import GuitarTabTranspose from "./GuitarTabTranspose";
import GuitarTunerDialog from "./GuitarTunerDialog";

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
    <figure className="flex flex-col items-center gap-1">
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
  const items = [
    tonality ? { label: "Key", value: tonality } : null,
    capo != null ? { label: "Capo", value: String(capo) } : null,
    tuning ? { label: "Tuning", value: tuning } : null,
  ].filter((item): item is { label: string; value: string } => item != null);

  if (items.length === 0 && tuningNotes == null) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((item) => (
        <span
          key={item.label}
          className="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-muted/40 px-2.5 py-1 text-sm"
        >
          <span className="text-muted-foreground">{item.label}</span>
          <span className="font-medium tabular-nums">{item.value}</span>
        </span>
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
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
        <GuitarTabDeviceSettingsBar
          speed={speed}
          semitones={semitones}
          useFlats={useFlats}
          onApply={(settings) => {
            setSpeed(settings.speed);
            setSemitones(settings.semitones);
            setUseFlats(settings.useFlats);
          }}
        />
        {actions && <div className="shrink-0">{actions}</div>}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="order-2 flex min-w-0 flex-col gap-5 lg:order-1">
          <header className="flex flex-col gap-3">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">{tab.songName}</h2>
              <p className="mt-1 text-muted-foreground">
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
          </header>

          {chords.length > 0 && (
            <div className="flex flex-wrap gap-4 rounded-lg border border-border/60 bg-muted/20 p-3">
              {chords.map((chord, index) => (
                <ChordDiagram key={`${chord.name}-${index}`} chord={chord} />
              ))}
            </div>
          )}

          <div className="sticky top-0 z-10 -mx-1 border-b border-border/50 bg-background/95 px-1 py-2 backdrop-blur">
            <div className="flex flex-wrap items-center gap-3">
              <GuitarTabAutoscroll speed={speed} onSpeedChange={setSpeed} />
              <div className="hidden h-6 w-px bg-border sm:block" aria-hidden />
              <GuitarTabTranspose
                semitones={semitones}
                useFlats={useFlats}
                onSemitonesChange={setSemitones}
                onUseFlatsChange={setUseFlats}
              />
            </div>
          </div>

          <div
            ref={sheetRef}
            className="relative w-full min-w-0 overflow-x-clip font-mono text-sm leading-6"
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
                return <div key={index} className="h-6" />;
              }

              if (block.kind === "section") {
                return (
                  <div
                    key={index}
                    className="mt-4 mb-1 font-sans text-base font-semibold first:mt-0"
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
          <div className="order-1 lg:sticky lg:top-4 lg:order-2 lg:self-start">
            {player}
          </div>
        )}
      </div>
    </div>
  );
}

export default GuitarTabContentView;
