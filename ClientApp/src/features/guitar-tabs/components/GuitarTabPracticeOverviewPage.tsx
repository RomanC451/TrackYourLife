import { useMemo, useState } from "react";
import { endOfDay, format, startOfDay, subDays } from "date-fns";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link } from "@tanstack/react-router";

import PageTitle from "@/components/common/PageTitle";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { colors } from "@/constants/tailwindColors";
import { useCustomQuery } from "@/hooks/useCustomQuery";
import { activateTableRowLink } from "@/lib/clickableTableRow";
import { formatDurationMs } from "@/lib/time";

import type { GuitarPracticeOverviewType } from "../api/guitarTabsApi";
import { useGuitarTabPractice } from "../context/GuitarTabPracticeHostProvider";
import { guitarPracticeQueryOptions } from "../queries/guitarPracticeQueries";

function toDateParam(date: Date) {
  return format(date, "yyyy-MM-dd");
}

function GuitarTabPracticeOverviewPage() {
  const { session, openCurrent } = useGuitarTabPractice();
  const [overviewType, setOverviewType] =
    useState<GuitarPracticeOverviewType>("Weekly");
  const range = useMemo(() => {
    const end = endOfDay(new Date());
    const start =
      overviewType === "Daily"
        ? startOfDay(subDays(end, 13))
        : overviewType === "Weekly"
          ? startOfDay(subDays(end, 83))
          : overviewType === "Monthly"
            ? startOfDay(subDays(end, 365))
            : startOfDay(subDays(end, 365 * 4));
    return { startDate: toDateParam(start), endDate: toDateParam(end) };
  }, [overviewType]);

  const { query: overviewQuery } = useCustomQuery(
    guitarPracticeQueryOptions.overview(range.startDate, range.endDate),
  );
  const { query: historyQuery } = useCustomQuery(
    guitarPracticeQueryOptions.durationHistory(
      overviewType,
      range.startDate,
      range.endDate,
    ),
  );
  const { query: mostPlayedQuery } = useCustomQuery(
    guitarPracticeQueryOptions.mostPlayed(range.startDate, range.endDate, 10),
  );

  const chartData =
    historyQuery.data?.map((item) => ({
      date: item.date,
      duration: item.value,
      label: item.date,
    })) ?? [];

  const overview = overviewQuery.data;

  return (
    <>
      <PageTitle title="Practice overview" />

      {session ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/10 p-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-primary uppercase">
              Session in progress
            </p>
            <p className="font-medium">{session.currentSongName}</p>
            <p className="text-sm text-muted-foreground">
              {session.sourceLabel}
            </p>
          </div>
          <Button type="button" onClick={openCurrent}>
            Open current tab
          </Button>
        </div>
      ) : null}

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground uppercase">Sessions</p>
          <p className="text-2xl font-semibold">
            {overview?.totalSessions ?? "—"}
          </p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground uppercase">
            Total practice time
          </p>
          <p className="text-2xl font-semibold">
            {overview
              ? formatDurationMs(overview.totalDurationSeconds * 1000)
              : "—"}
          </p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground uppercase">Active now</p>
          <p className="text-2xl font-semibold">
            {overview?.hasActiveSession ? "Yes" : "No"}
          </p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Practice time</h2>
        <Select
          value={overviewType}
          onValueChange={(value) =>
            setOverviewType(value as GuitarPracticeOverviewType)
          }
        >
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Daily">Daily</SelectItem>
            <SelectItem value="Weekly">Weekly</SelectItem>
            <SelectItem value="Monthly">Monthly</SelectItem>
            <SelectItem value="Yearly">Yearly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="mb-10 h-[300px] w-full rounded-lg border p-3">
        {chartData.length === 0 ? (
          <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No practice time in this range yet.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis
                tickFormatter={(value) => formatDurationMs(Number(value) * 1000)}
                width={64}
              />
              <Tooltip
                formatter={(value: number) => [
                  formatDurationMs(value * 1000),
                  "Duration",
                ]}
              />
              <Bar dataKey="duration" fill={colors.blue} name="Duration" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Most played</h2>
        <Button asChild variant="outline" size="sm">
          <Link to="/guitar-tabs/history">History</Link>
        </Button>
      </div>
      {(mostPlayedQuery.data ?? []).length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Open tabs to start building most-played stats.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Song</TableHead>
              <TableHead>Plays</TableHead>
              <TableHead>Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(mostPlayedQuery.data ?? []).map((song) => (
              <TableRow
                key={song.tabUrl}
                className="cursor-pointer"
                onClick={activateTableRowLink}
              >
                <TableCell>
                  <Link
                    to="/guitar-tabs/tab"
                    search={{ url: song.tabUrl }}
                    className="font-medium hover:underline"
                  >
                    {song.songName}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {song.artistName}
                  </p>
                </TableCell>
                <TableCell>{song.playCount}</TableCell>
                <TableCell>
                  {formatDurationMs(song.totalDurationSeconds * 1000)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}

export default GuitarTabPracticeOverviewPage;
