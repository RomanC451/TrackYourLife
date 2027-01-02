"use no memo";

import { useState } from "react";
import { format, isSameDay } from "date-fns";

import { ChartLoadingOverlay } from "@/components/common/ChartLoadingOverlay";
import { useCustomQuery } from "@/hooks/useCustomQuery";
import { cn } from "@/lib/utils";
import type { ReadingOverviewType } from "@/services/openapi";

import { readingPagesHistoryQueryOptions } from "../../queries/readingQueries";

const OPTIONS: Array<{ value: ReadingOverviewType; label: string }> = [
  { value: "Daily", label: "Day" },
  { value: "Weekly", label: "Week" },
  { value: "Monthly", label: "Month" },
];

function ReadingPagesChart() {
  const [overviewType, setOverviewType] =
    useState<ReadingOverviewType>("Weekly");

  const { query: pagesHistoryQuery, isDelayedFetching } = useCustomQuery(
    readingPagesHistoryQueryOptions.byOverviewType(overviewType),
  );

  const chartData =
    pagesHistoryQuery.data?.map((item) => ({
      date: item.date,
      pages: item.pages,
      startDate: item.startDate ? new Date(item.startDate) : new Date(item.date),
      endDate: item.endDate ? new Date(item.endDate) : new Date(item.date),
    })) ?? [];

  const hasReadingData = chartData.some((item) => item.pages > 0);
  const max = Math.max(1, ...chartData.map((item) => item.pages));
  const total = chartData.reduce((sum, item) => sum + item.pages, 0);
  const every = overviewType === "Daily" ? 5 : overviewType === "Weekly" ? 2 : 1;
  const rangeLabel =
    overviewType === "Daily"
      ? "Last 30 days"
      : overviewType === "Weekly"
        ? "Last 12 weeks"
        : "Last 12 months";

  const formatTick = (value: string) => {
    const date = new Date(value);
    if (overviewType === "Monthly") {
      return format(date, "MMM");
    }
    return format(date, "MMM dd");
  };

  const formatTooltipDate = (startDate?: Date, endDate?: Date) => {
    if (!startDate || !endDate) return "";
    if (isSameDay(startDate, endDate)) {
      return format(startDate, "MMM dd, yyyy");
    }
    if (overviewType === "Weekly") {
      return `${format(startDate, "EEE, MMM dd")} - ${format(endDate, "EEE, MMM dd, yyyy")}`;
    }
    return `${format(startDate, "MMM dd")} - ${format(endDate, "MMM dd, yyyy")}`;
  };

  return (
    <section aria-labelledby="pages-chart-heading" className="panel relative p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="pages-chart-heading" className="micro-label">
            Pages over time
          </h2>
          <p className="mt-1.5 font-display text-2xl font-semibold tabular">
            {total.toLocaleString("en-US")}
            <span className="ml-1.5 font-sans text-sm font-normal text-muted-foreground">
              pages · {rangeLabel.toLowerCase()}
            </span>
          </p>
          <p className="sr-only">Pages read</p>
        </div>
        <div
          role="group"
          aria-label="Time range"
          className="inline-flex rounded-lg border border-border p-0.5"
        >
          {OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={overviewType === option.value}
              onClick={() => setOverviewType(option.value)}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                overviewType === option.value
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {!hasReadingData && !pagesHistoryQuery.isFetching ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Finish a reading session to see your pages chart.
        </p>
      ) : (
        <div
          className="mt-6"
          role="img"
          aria-label={`Pages read ${rangeLabel.toLowerCase()}: ${total} pages`}
        >
          <div className="flex items-baseline justify-between text-[11px] text-muted-foreground tabular">
            <span>{max} pages</span>
            <span>peak</span>
          </div>
          <div className="mt-2 flex h-48 items-end gap-1 border-b border-border pb-px sm:gap-1.5">
            {chartData.map((point) => {
              const height =
                point.pages > 0 ? Math.max(4, (point.pages / max) * 100) : 1.5;
              return (
                <div
                  key={point.date}
                  title={`${formatTooltipDate(point.startDate, point.endDate)}: ${point.pages} ${point.pages === 1 ? "page" : "pages"}`}
                  className="group flex h-full flex-1 items-end"
                >
                  <div
                    className={cn(
                      "w-full rounded-t-[3px] transition-colors",
                      point.pages > 0
                        ? "bg-primary/70 group-hover:bg-primary"
                        : "bg-secondary",
                    )}
                    style={{ height: `${height}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-1 sm:gap-1.5">
            {chartData.map((point, index) => (
              <div key={point.date} className="flex-1 text-center">
                <span className="text-[10px] text-muted-foreground tabular">
                  {index % every === 0 || index === chartData.length - 1
                    ? formatTick(point.date)
                    : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      <ChartLoadingOverlay show={isDelayedFetching} />
    </section>
  );
}

export default ReadingPagesChart;
