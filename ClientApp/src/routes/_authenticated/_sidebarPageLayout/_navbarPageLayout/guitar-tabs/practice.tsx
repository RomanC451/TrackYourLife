import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authenticated/_sidebarPageLayout/_navbarPageLayout/guitar-tabs/practice",
)({
  beforeLoad: () => {
    throw redirect({ to: "/guitar-tabs/overview" });
  },
});
