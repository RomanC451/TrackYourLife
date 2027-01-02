import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import type { BookDto } from "@/services/openapi";

import { booksQueryOptions } from "../queries/booksQuery";
import { BookCard, EmptyPanel } from "../../ui/ReadingCards";
import { readingPrimaryButtonClass } from "../../ui/readingUi";
import LibraryFilterBar, {
  type LibraryFilter,
  type LibrarySort,
} from "./LibraryFilterBar";

function compareBooks(a: BookDto, b: BookDto, sort: LibrarySort) {
  if (sort === "author") {
    return (
      a.author.localeCompare(b.author, undefined, { sensitivity: "base" }) ||
      a.title.localeCompare(b.title, undefined, { sensitivity: "base" })
    );
  }

  if (sort === "currentPage") {
    return a.currentPage - b.currentPage || a.title.localeCompare(b.title);
  }

  return a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
}

function BooksLibraryPage() {
  const { data } = useSuspenseQuery(booksQueryOptions.list());
  const [status, setStatus] = useState<LibraryFilter>("all");
  const [sort, setSort] = useState<LibrarySort>("title");

  const books = useMemo(() => {
    const filtered =
      status === "all" ? data : data.filter((book) => book.status === status);
    return [...filtered].sort((a, b) => compareBooks(a, b, sort));
  }, [data, sort, status]);

  const isFiltered = status !== "all";

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="micro-label">Library</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-balance">
            Your books.
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {books.length} {books.length === 1 ? "book" : "books"}
            {isFiltered
              ? books.length === 1
                ? " matches this filter"
                : " match this filter"
              : " in total"}
            .
          </p>
        </div>
        <Link to="/reading/books/create" className={readingPrimaryButtonClass}>
          Add book
        </Link>
      </header>

      {data.length > 0 && (
        <LibraryFilterBar
          status={status}
          sort={sort}
          onStatusChange={setStatus}
          onSortChange={setSort}
        />
      )}

      {books.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      ) : isFiltered ? (
        <EmptyPanel title="No books match this filter.">
          <button
            type="button"
            onClick={() => setStatus("all")}
            className="text-primary underline-offset-4 hover:underline"
          >
            Show all books
          </button>
        </EmptyPanel>
      ) : (
        <EmptyPanel title="Your library is empty.">
          <p>Add the book you are reading now — you can keep notes and sessions with it.</p>
          <Link
            to="/reading/books/create"
            className={`${readingPrimaryButtonClass} mt-4`}
          >
            Add your first book
          </Link>
        </EmptyPanel>
      )}
    </div>
  );
}

export default BooksLibraryPage;
