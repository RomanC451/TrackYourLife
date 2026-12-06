export type PracticeDockSide = "left" | "right";

export type PracticeDockPosition = {
  side: PracticeDockSide;
  topPct: number;
};

const STORAGE_KEY = "guitar-practice-dock-position";

const DEFAULT_POSITION: PracticeDockPosition = {
  side: "right",
  topPct: 50,
};

export function clampDockTopPct(topPct: number): number {
  return Math.min(90, Math.max(10, topPct));
}

export function readPracticeDockPosition(): PracticeDockPosition {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw == null || raw.length === 0) {
      return DEFAULT_POSITION;
    }
    const parsed = JSON.parse(raw) as Partial<PracticeDockPosition>;
    const side = parsed.side === "left" ? "left" : "right";
    const topPct =
      typeof parsed.topPct === "number"
        ? clampDockTopPct(parsed.topPct)
        : DEFAULT_POSITION.topPct;
    return { side, topPct };
  } catch {
    return DEFAULT_POSITION;
  }
}

export function writePracticeDockPosition(position: PracticeDockPosition) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      side: position.side,
      topPct: clampDockTopPct(position.topPct),
    }),
  );
}
