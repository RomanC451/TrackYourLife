import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Table, TableBody, TableCell, TableRow } from "../table";

describe("Table", () => {
  it("wraps the table so wide content can scroll horizontally", () => {
    const { container } = render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>Wide cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    expect(screen.getByText("Wide cell")).toBeInTheDocument();
    expect(container.firstChild).toHaveClass("overflow-x-auto", "max-w-full");
  });

  it("can render without the overflow wrapper", () => {
    const { container } = render(
      <Table unwrapped>
        <TableBody>
          <TableRow>
            <TableCell>Plain cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    expect(container.firstChild?.nodeName).toBe("TABLE");
  });
});
