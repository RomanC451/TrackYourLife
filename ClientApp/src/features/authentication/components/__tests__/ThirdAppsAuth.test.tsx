import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { authModes } from "../../data/enums";
import ThirdAppsAuth from "../ThirdAppsAuth";

const { mockUseGoogleSignIn } = vi.hoisted(() => ({
  mockUseGoogleSignIn: vi.fn(),
}));

vi.mock("../../hooks/useGoogleSignIn", () => ({
  default: (...args: unknown[]) => mockUseGoogleSignIn(...args),
}));

describe("ThirdAppsAuth", () => {
  beforeEach(() => {
    mockUseGoogleSignIn.mockReturnValue({
      buttonContainerRef: createRef<HTMLDivElement>(),
      enabled: false,
      pendingState: { isPending: false, isDelayedPending: false },
    });
  });

  it("shows Google sign-in without a GitHub option on login", () => {
    render(<ThirdAppsAuth disabled={false} authMode={authModes.logIn} />);

    expect(screen.queryByText(/github/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign in with Google" }),
    ).toBeInTheDocument();
  });

  it("shows Google sign-up without a GitHub option on sign up", () => {
    render(<ThirdAppsAuth disabled={false} authMode={authModes.singUp} />);

    expect(screen.queryByText(/github/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign up with Google" }),
    ).toBeInTheDocument();
  });

  it("keeps the custom Google button available when Google sign-in is enabled", () => {
    mockUseGoogleSignIn.mockReturnValue({
      buttonContainerRef: createRef<HTMLDivElement>(),
      enabled: true,
      pendingState: { isPending: false, isDelayedPending: false },
    });

    render(<ThirdAppsAuth disabled={false} authMode={authModes.logIn} />);

    expect(screen.queryByText(/github/i)).not.toBeInTheDocument();
    expect(screen.getByText("Sign in with Google")).toBeInTheDocument();
  });

  it("hides leftover Google button chrome behind the custom sign-in button", () => {
    const buttonContainerRef = createRef<HTMLDivElement>();
    mockUseGoogleSignIn.mockReturnValue({
      buttonContainerRef,
      enabled: true,
      pendingState: { isPending: false, isDelayedPending: false },
    });

    render(<ThirdAppsAuth disabled={false} authMode={authModes.logIn} />);

    const googleButton = screen.getByRole("button", {
      name: "Sign in with Google",
    });
    expect(googleButton.querySelector("svg")).not.toBeNull();
    expect(googleButton).toHaveClass("shadow-none");
    expect(buttonContainerRef.current).toHaveClass("opacity-0");
    expect(buttonContainerRef.current).not.toHaveClass("opacity-[0.01]");
    expect(buttonContainerRef.current?.className).toContain("[&>div]:block");
    expect(buttonContainerRef.current?.className).not.toContain("[&>div]:flex");
    expect(buttonContainerRef.current?.className).toContain(
      "[&_iframe]:pointer-events-none",
    );
  });
});
