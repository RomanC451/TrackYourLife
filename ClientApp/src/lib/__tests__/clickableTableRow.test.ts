import { describe, expect, it, vi } from "vitest";

import { activateTableRowLink } from "../clickableTableRow";

function createRow() {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  const link = document.createElement("a");
  link.href = "/reading/books/book-1";
  link.textContent = "Book";
  cell.append(link);
  row.append(cell);
  document.body.append(row);
  return { row, link, cell };
}

describe("activateTableRowLink", () => {
  it("clicks the row link when a non-interactive cell is pressed", () => {
    const { row, link, cell } = createRow();
    const click = vi.spyOn(link, "click").mockImplementation(() => {});

    activateTableRowLink({
      target: cell,
      currentTarget: row,
      metaKey: false,
      ctrlKey: false,
    } as never);

    expect(click).toHaveBeenCalledTimes(1);
    row.remove();
  });

  it("leaves button clicks to the button", () => {
    const { row, link } = createRow();
    const button = document.createElement("button");
    row.append(button);
    const click = vi.spyOn(link, "click").mockImplementation(() => {});

    activateTableRowLink({
      target: button,
      currentTarget: row,
      metaKey: false,
      ctrlKey: false,
    } as never);

    expect(click).not.toHaveBeenCalled();
    row.remove();
  });
});
