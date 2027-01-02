import { BookStatus } from "@/services/openapi";
import { cn } from "@/lib/utils";

import {
  readingChipActiveClass,
  readingChipClass,
  readingChipIdleClass,
  readingInputClass,
} from "../../ui/readingUi";
import { STATUS_LABEL } from "../../ui/ReadingDisplay";

export type LibrarySort = "title" | "author" | "currentPage";
export type LibraryFilter = "all" | BookStatus;

const FILTERS: Array<{ value: LibraryFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: BookStatus.NotStarted, label: STATUS_LABEL[BookStatus.NotStarted] },
  { value: BookStatus.Ongoing, label: STATUS_LABEL[BookStatus.Ongoing] },
  { value: BookStatus.Finished, label: STATUS_LABEL[BookStatus.Finished] },
];

const SORTS: Array<{ value: LibrarySort; label: string }> = [
  { value: "title", label: "Title" },
  { value: "author", label: "Author" },
  { value: "currentPage", label: "Current page" },
];

type LibraryFilterBarProps = {
  status: LibraryFilter;
  sort: LibrarySort;
  onStatusChange: (status: LibraryFilter) => void;
  onSortChange: (sort: LibrarySort) => void;
};

function LibraryFilterBar({
  status,
  sort,
  onStatusChange,
  onSortChange,
}: LibraryFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div
        role="group"
        aria-label="Filter by status"
        className="flex flex-wrap items-center gap-2"
      >
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={status === filter.value}
            onClick={() => onStatusChange(filter.value)}
            className={cn(
              readingChipClass,
              status === filter.value ? readingChipActiveClass : readingChipIdleClass,
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="sort" className="micro-label">
          Sort by
        </label>
        <select
          id="sort"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as LibrarySort)}
          className={`${readingInputClass} h-8 w-auto py-1 text-xs`}
        >
          {SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default LibraryFilterBar;
