import { createFileRoute } from "@tanstack/react-router";

import GuitarTabPracticePage from "@/features/guitar-tabs/components/GuitarTabPracticePage";

export const Route = createFileRoute(
  "/_authenticated/_sidebarPageLayout/_navbarPageLayout/guitar-tabs/practice",
)({
  component: GuitarTabPracticePage,
});
