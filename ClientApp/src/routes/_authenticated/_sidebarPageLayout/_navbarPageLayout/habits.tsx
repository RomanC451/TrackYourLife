import { createFileRoute } from "@tanstack/react-router";

import PageCard from "@/components/common/PageCard";
import HabitsPage from "@/features/habits/components/HabitsPage";
import { habitsQueryOptions } from "@/features/habits/queries/habitsQueries";
import { queryClient } from "@/queryClient";

export const Route = createFileRoute(
  "/_authenticated/_sidebarPageLayout/_navbarPageLayout/habits",
)({
  component: RouteComponent,
  loader: () => {
    queryClient.ensureQueryData(habitsQueryOptions.overview);
  },
});

function RouteComponent() {
  return (
    <PageCard>
      <HabitsPage />
    </PageCard>
  );
}
