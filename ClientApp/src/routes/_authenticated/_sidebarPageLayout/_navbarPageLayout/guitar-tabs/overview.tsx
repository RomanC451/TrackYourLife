import { createFileRoute } from "@tanstack/react-router";

import PageCard from "@/components/common/PageCard";
import GuitarTabPracticeOverviewPage from "@/features/guitar-tabs/components/GuitarTabPracticeOverviewPage";

export const Route = createFileRoute(
  "/_authenticated/_sidebarPageLayout/_navbarPageLayout/guitar-tabs/overview",
)({
  component: () => (
    <PageCard>
      <GuitarTabPracticeOverviewPage />
    </PageCard>
  ),
});
