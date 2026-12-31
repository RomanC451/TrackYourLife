import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import PageCard from "../PageCard";

describe("PageCard", () => {
  it("renders children inside the card container", () => {
    render(
      <PageCard>
        <p>Page content</p>
      </PageCard>,
    );

    expect(screen.getByText("Page content")).toBeInTheDocument();
  });

  it("lets the page card shrink so wide tables stay inside the layout", () => {
    const { container } = render(
      <PageCard>
        <p>Page content</p>
      </PageCard>,
    );

    expect(container.firstChild).toHaveClass("min-w-0");
    expect(container.querySelector(".min-w-0.grow")).toBeInTheDocument();
  });
});
