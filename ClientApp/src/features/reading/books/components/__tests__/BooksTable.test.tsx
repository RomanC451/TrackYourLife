import { fireEvent, render, screen } from "@testing-library/react";
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BookStatus, type BookDto } from "@/services/openapi";

import BooksTable from "../BooksTable";
import useBooksTable from "../booksTable/useBooksTable";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    params,
  }: {
    children: React.ReactNode;
    to: string;
    params?: { bookId?: string };
  }) => (
    <a href={to.replace("$bookId", params?.bookId ?? "")}>{children}</a>
  ),
}));

vi.mock("../booksTable/BooksTableRowActions", () => ({
  default: () => (
    <button type="button" data-testid="book-actions">
      Open menu
    </button>
  ),
}));

const book: BookDto = {
  id: "book-1",
  title: "Coridorul îngust",
  author: "Daron Acemoglu",
  totalPages: 526,
  currentPage: 400,
  status: BookStatus.Ongoing,
  createdAt: "2026-01-01",
  suggestMarkAsFinished: false,
  isLoading: false,
  isDeleting: false,
};

describe("BooksTable.Content", () => {
  it("opens the book when a non-title cell is clicked", () => {
    const { result } = renderHook(() => useBooksTable([book]));

    render(<BooksTable.Content table={result.current.table} />);

    const link = screen.getByRole("link", { name: book.title });
    const click = vi.spyOn(link, "click").mockImplementation(() => {});

    fireEvent.click(screen.getByText(book.author));

    expect(click).toHaveBeenCalledTimes(1);
  });

  it("does not open the book when the row actions button is clicked", () => {
    const { result } = renderHook(() => useBooksTable([book]));

    render(<BooksTable.Content table={result.current.table} />);

    const link = screen.getByRole("link", { name: book.title });
    const click = vi.spyOn(link, "click").mockImplementation(() => {});

    fireEvent.click(screen.getByTestId("book-actions"));

    expect(click).not.toHaveBeenCalled();
  });

  it("keeps the books table inside a horizontal scroll container", () => {
    const { result } = renderHook(() => useBooksTable([book]));

    const { container } = render(
      <BooksTable.Content table={result.current.table} />,
    );

    expect(container.querySelector(".overflow-x-auto")).toBeInTheDocument();
  });
});
