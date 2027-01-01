import { cn } from "@/lib/utils";

export const btnBase =
  "inline-flex items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40";

export const btnPrimary = cn(
  btnBase,
  "h-9 bg-primary px-3 text-primary-foreground hover:bg-primary/90 active:translate-y-px",
);

export const btnOutline = cn(
  btnBase,
  "h-9 border border-border bg-foreground/[0.03] px-3 text-foreground hover:border-foreground/20 hover:bg-foreground/[0.07] active:translate-y-px",
);

export const btnDanger = cn(
  btnBase,
  "h-9 bg-destructive px-3 text-destructive-foreground hover:bg-destructive/90 active:translate-y-px",
);

export const btnGhost =
  "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:pointer-events-none disabled:opacity-35";

export const btnGhostDanger = cn(
  btnGhost,
  "text-destructive hover:bg-destructive/10 hover:text-destructive",
);

export const fieldCls =
  "h-9 w-full rounded-lg border border-border bg-foreground/[0.04] px-3 text-sm text-foreground transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 aria-[invalid=true]:border-destructive/70";

export const cancelCls = cn(btnGhost, "h-9 px-3 text-[13px]");
export const fieldLabel = "text-xs font-medium text-muted-foreground";
export const helper = "text-[11px] leading-relaxed text-muted-foreground";

export const habitDialogClass =
  "max-h-[calc(100dvh-1.5rem)] w-[min(26rem,calc(100vw-1.5rem))] max-w-none gap-0 overflow-hidden rounded-2xl border-border bg-card p-0 text-card-foreground shadow-2xl shadow-foreground/20 sm:rounded-2xl";
