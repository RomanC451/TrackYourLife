import { createFileRoute } from "@tanstack/react-router";

import PageCard from "@/components/common/PageCard";
import NotesShorts from "@/features/reading/shorts/NotesShorts";

export const Route = createFileRoute(
  "/_authenticated/_sidebarPageLayout/_navbarPageLayout/reading/shorts",
)({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <PageCard>
      <NotesShorts />
    </PageCard>
  );
}
