import { Pencil, Shield, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { BadHabitDto } from "@/services/openapi";

import {
  formatUtcInLocal,
  getSlipTimerParts,
  slipFreeStatusLabel,
} from "../lib/habitTime";
import HabitHistory from "./HabitHistory";

type BadHabitCardProps = {
  habit: BadHabitDto;
  nowMs: number;
  isBusy?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onRecordSlip: () => void;
  onUndoSlip: () => void;
};

function TimerBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="min-w-16 rounded-lg border bg-background/60 px-3 py-2 text-center">
      <p className="text-2xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function BadHabitCard({
  habit,
  nowMs,
  isBusy = false,
  onEdit,
  onDelete,
  onRecordSlip,
  onUndoSlip,
}: BadHabitCardProps) {
  const parts = getSlipTimerParts(habit.timerStartedAtUtc, nowMs);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-lg">{habit.name}</CardTitle>
            <Badge
              variant="secondary"
              className="gap-1 rounded-full font-normal [&_svg]:size-3.5"
            >
              <Shield />
              {slipFreeStatusLabel(parts)}
            </Badge>
          </div>
          <CardDescription>
            {habit.lastSlipAtUtc
              ? `Last slip ${formatUtcInLocal(habit.lastSlipAtUtc)}`
              : "Timer started when this habit was created"}
          </CardDescription>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button variant="outline" className="min-h-10" onClick={onEdit}>
            <Pencil />
            Edit
          </Button>
          <Button variant="outline" className="min-h-10" onClick={onDelete}>
            <Trash2 />
            Delete
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <TimerBlock
            value={parts.days}
            label={parts.days === 1 ? "day" : "days"}
          />
          <TimerBlock
            value={parts.hours}
            label={parts.hours === 1 ? "hour" : "hours"}
          />
          <TimerBlock
            value={parts.minutes}
            label={parts.minutes === 1 ? "minute" : "minutes"}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button className="min-h-10" disabled={isBusy} onClick={onRecordSlip}>
            Record slip
          </Button>
          {habit.canUndoSlip ? (
            <Button
              variant="outline"
              className="min-h-10"
              disabled={isBusy}
              onClick={onUndoSlip}
            >
              Undo latest slip
            </Button>
          ) : null}
        </div>
        <HabitHistory days={habit.history} kind="bad" />
      </CardContent>
    </Card>
  );
}

export default BadHabitCard;
